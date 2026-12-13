import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { checkCollectionStatus, verifyLipilaWebhook } from "@/app/lib/lipila";
import { activateInvoice } from "@/app/lib/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const webhookId = request.headers.get("webhook-id");
  const webhookTimestamp = request.headers.get("webhook-timestamp");
  const webhookSignature = request.headers.get("webhook-signature");

  let verified: boolean;
  try {
    verified = await verifyLipilaWebhook({ id: webhookId, timestamp: webhookTimestamp, signature: webhookSignature }, rawBody);
  } catch (error) {
    console.error("Lipila webhook verification errored:", error);
    return NextResponse.json({ error: "Verification error" }, { status: 500 });
  }
  if (!verified || !webhookId) {
    console.error("Lipila webhook rejected: invalid or missing signature.");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: { referenceId?: string; status?: string; amount?: number; currency?: string; message?: string; identifier?: string };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const sql = database();

  // Idempotency that stays retry-safe: a webhook-id already marked 'completed' is a true
  // duplicate (no-op). One that's 'processing' or 'failed' didn't finish — retry the work,
  // don't skip it, so a transient failure (e.g. the status-check call below erroring) never
  // leaves a real payment stuck forever.
  const inserted = await sql`
    INSERT INTO subscription_webhook_events (webhook_id, raw_payload)
    VALUES (${webhookId}, ${JSON.stringify(payload)}::jsonb)
    ON CONFLICT (webhook_id) DO NOTHING
    RETURNING webhook_id
  `;
  if (!inserted.length) {
    const existing = await sql`SELECT status FROM subscription_webhook_events WHERE webhook_id = ${webhookId}`;
    if (existing.length && existing[0].status === "completed") {
      return NextResponse.json({ ok: true, note: "Already processed." });
    }
  }

  const referenceId = payload.referenceId;
  if (!referenceId) {
    await sql`UPDATE subscription_webhook_events SET status = 'failed', note = 'Missing referenceId in payload', updated_at = now() WHERE webhook_id = ${webhookId}`;
    return NextResponse.json({ ok: true, note: "No referenceId; nothing to do." });
  }

  const invoiceRows = await sql`
    SELECT id::text AS id, amount_zmw::text AS "amountZmw", currency, status
    FROM subscription_invoices WHERE provider_reference_id = ${referenceId}
  `;
  if (!invoiceRows.length) {
    await sql`UPDATE subscription_webhook_events SET status = 'failed', note = 'No invoice for this referenceId', updated_at = now() WHERE webhook_id = ${webhookId}`;
    return NextResponse.json({ ok: true, note: "No matching invoice; nothing to do." });
  }
  const invoice = invoiceRows[0] as { id: string; amountZmw: string; currency: string; status: string };

  // Authoritative check — never trust the webhook body alone for amount/currency/status.
  let authoritative;
  try {
    authoritative = await checkCollectionStatus(referenceId);
  } catch (error) {
    // Leave the webhook event 'processing' and return non-2xx so Lipila retries; this is
    // exactly the transient-failure case that must stay retryable rather than being swallowed.
    console.error("Lipila status check failed during webhook processing:", error);
    return NextResponse.json({ error: "Status check failed, please retry." }, { status: 502 });
  }

  const amountMatches = Number(authoritative.amount) === Number(invoice.amountZmw);
  const currencyMatches = authoritative.currency === invoice.currency;

  if (!amountMatches || !currencyMatches) {
    await sql`
      UPDATE subscription_webhook_events SET status = 'failed', note = ${`Amount/currency mismatch: expected ${invoice.amountZmw} ${invoice.currency}, got ${authoritative.amount} ${authoritative.currency}`}, updated_at = now()
      WHERE webhook_id = ${webhookId}
    `;
    console.error(`Lipila webhook amount/currency mismatch for invoice ${invoice.id}: expected ${invoice.amountZmw} ${invoice.currency}, got ${authoritative.amount} ${authoritative.currency}`);
    return NextResponse.json({ ok: true, note: "Mismatch recorded for manual review." });
  }

  if (authoritative.status === "Successful") {
    if (invoice.status !== "paid") {
      await activateInvoice(invoice.id);
    }
    await sql`UPDATE subscription_webhook_events SET status = 'completed', invoice_id = ${invoice.id}::uuid, updated_at = now() WHERE webhook_id = ${webhookId}`;
    return NextResponse.json({ ok: true });
  }

  if (authoritative.status === "Failed") {
    await sql`UPDATE subscription_invoices SET status = 'failed', failure_reason = ${authoritative.message || "Payment failed"}, updated_at = now() WHERE id = ${invoice.id}::uuid AND status != 'paid'`;
    await sql`UPDATE subscription_webhook_events SET status = 'completed', invoice_id = ${invoice.id}::uuid, updated_at = now() WHERE webhook_id = ${webhookId}`;
    return NextResponse.json({ ok: true });
  }

  // Still "Pending" at the authoritative check — nothing actionable yet; the real resolution
  // arrives as a later, separate webhook. Don't mark this delivery completed/failed either way.
  await sql`UPDATE subscription_webhook_events SET note = 'Status still pending at authoritative check', updated_at = now() WHERE webhook_id = ${webhookId}`;
  return NextResponse.json({ ok: true, note: "Still pending." });
}
