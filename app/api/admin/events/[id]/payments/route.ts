import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { createAuth } from "@/app/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireAdmin() {
  const session = await createAuth().api.getSession({ headers: await headers() });
  return !!session && (session.user as typeof session.user & { role?: string }).role === "admin";
}
function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const sql = database();
    const rows = await sql`
      SELECT a.id::text AS "accountId", a.guest_id::text AS "guestId",
        a.guest_name AS "guestName", a.amount_due_zmw::text AS "amountDueZmw",
        COALESCE(SUM(p.amount_zmw) FILTER (WHERE p.status = 'confirmed'), 0)::text AS "amountPaidZmw",
        (a.amount_due_zmw - COALESCE(SUM(p.amount_zmw) FILTER (WHERE p.status = 'confirmed'), 0))::text AS "balanceZmw",
        COUNT(p.id)::int AS "paymentCount",
        a.source, a.needs_review AS "needsReview", a.review_reason AS "reviewReason",
        CASE WHEN COALESCE(SUM(p.amount_zmw) FILTER (WHERE p.status = 'confirmed'), 0) = 0 THEN 'unpaid'
          WHEN COALESCE(SUM(p.amount_zmw) FILTER (WHERE p.status = 'confirmed'), 0) < a.amount_due_zmw THEN 'partially_paid'
          WHEN COALESCE(SUM(p.amount_zmw) FILTER (WHERE p.status = 'confirmed'), 0) = a.amount_due_zmw THEN 'paid'
          ELSE 'overpaid' END AS status
      FROM guest_payment_accounts a
      LEFT JOIN guest_payment_records p ON p.account_id = a.id
      WHERE a.invitation_id = ${id}::uuid
      GROUP BY a.id ORDER BY a.created_at DESC
    `;
    const history = await sql`
      SELECT p.id::text AS id, p.account_id::text AS "accountId", p.amount_zmw::text AS "amountZmw",
        p.payment_method AS "paymentMethod", p.transaction_reference AS "transactionReference",
        p.notes, p.status, p.received_at AS "receivedAt", a.guest_name AS "guestName"
      FROM guest_payment_records p
      JOIN guest_payment_accounts a ON a.id = p.account_id
      WHERE a.invitation_id = ${id}::uuid ORDER BY p.received_at DESC
    `;
    const totals = await sql`
      SELECT
        (SELECT COALESCE(SUM(amount_due_zmw), 0) FROM guest_payment_accounts WHERE invitation_id = ${id}::uuid)::text AS "expectedZmw",
        (SELECT COALESCE(SUM(p.amount_zmw), 0) FROM guest_payment_records p JOIN guest_payment_accounts a ON a.id = p.account_id WHERE a.invitation_id = ${id}::uuid AND p.status = 'confirmed')::text AS "collectedZmw"
    `;
    return NextResponse.json({ accounts: rows, history, totals: totals[0] });
  } catch (error) {
    console.error("Guest payment list failed:", error);
    return NextResponse.json({ error: "Could not load guest payments." }, { status: 500 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await createAuth().api.getSession({ headers: await headers() });
    if (!session || (session.user as typeof session.user & { role?: string }).role !== "admin") {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    const { id } = await context.params;
    const body = await request.json() as Record<string, unknown>;
    const guestId = typeof body.guestId === "string" ? body.guestId : "";
    if (body.action === "assign") {
      const pricingOptionId = typeof body.pricingOptionId === "string" ? body.pricingOptionId : "";
      const sql = database();
      const assigned = await sql`
        INSERT INTO guest_payment_accounts (invitation_id, guest_id, pricing_option_id, guest_name, amount_due_zmw, source, needs_review, review_reason)
        SELECT g.invitation_id, g.id, p.id, g.full_name, p.amount_zmw, 'admin', false, NULL
        FROM invitation_guests g JOIN event_pricing_options p ON p.id = ${pricingOptionId}::uuid AND p.invitation_id = g.invitation_id AND p.is_active = true
        WHERE g.id = ${guestId}::uuid AND g.invitation_id = ${id}::uuid AND g.archived_at IS NULL
        ON CONFLICT (invitation_id, guest_id) DO UPDATE SET pricing_option_id = EXCLUDED.pricing_option_id, amount_due_zmw = EXCLUDED.amount_due_zmw, guest_name = EXCLUDED.guest_name, source = 'admin', needs_review = false, review_reason = NULL, updated_at = now()
        RETURNING id::text AS "accountId"
      `;
      if (!assigned.length) return NextResponse.json({ error: "Choose a valid active price and guest for this event." }, { status: 400 });
      return NextResponse.json({ account: assigned[0] });
    }
    if (body.action === "resolve_review") {
      const accountId = typeof body.accountId === "string" ? body.accountId : "";
      const sql = database();
      const resolved = await sql`
        UPDATE guest_payment_accounts SET needs_review = false, review_reason = NULL, updated_at = now()
        WHERE id = ${accountId}::uuid AND invitation_id = ${id}::uuid
        RETURNING id::text AS "accountId"
      `;
      if (!resolved.length) return NextResponse.json({ error: "Account not found for this event." }, { status: 404 });
      return NextResponse.json({ account: resolved[0] });
    }
    const amount = typeof body.amountZmw === "string" || typeof body.amountZmw === "number" ? String(body.amountZmw) : "";
    const method = typeof body.paymentMethod === "string" ? body.paymentMethod : "";
    const reference = typeof body.transactionReference === "string" ? body.transactionReference.trim().slice(0, 120) : null;
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 500) : null;
    if (!guestId || !/^\d{1,8}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0 ||
      !["cash", "mobile_money", "bank_transfer", "other"].includes(method)) {
      return NextResponse.json({ error: "Choose a guest, enter a positive amount and select a valid payment method." }, { status: 400 });
    }
    const sql = database();
    const userEmail = session.user.email;
    const guest = await sql`
      SELECT id FROM invitation_guests WHERE id = ${guestId}::uuid AND invitation_id = ${id}::uuid AND archived_at IS NULL
    `;
    if (!guest.length) return NextResponse.json({ error: "Guest not found for this event." }, { status: 404 });
    const account = await sql`
      SELECT id FROM guest_payment_accounts WHERE invitation_id = ${id}::uuid AND guest_id = ${guestId}::uuid
    `;
    if (!account.length) {
      return NextResponse.json({ error: "Assign a price to this guest before recording a payment." }, { status: 409 });
    }
    const result = await sql`
      WITH payment AS (
        INSERT INTO guest_payment_records (account_id, amount_zmw, payment_method, transaction_reference, notes, recorded_by)
        VALUES (${account[0].id}::uuid, ${amount}::numeric, ${method}, ${reference}, ${notes}, ${userEmail})
        RETURNING id, account_id, amount_zmw
      ), ledger AS (
        INSERT INTO financial_ledger_entries (invitation_id, payment_record_id, entry_type, amount_zmw, description, created_by)
        SELECT ${id}::uuid, p.id, 'manual_guest_payment', p.amount_zmw, 'Manual guest payment received', ${userEmail}
        FROM payment p
        RETURNING id
      )
      SELECT p.id::text AS id, p.amount_zmw::text AS "amountZmw" FROM payment p
    `;
    return NextResponse.json({ payment: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Guest payment create failed:", error);
    return NextResponse.json({ error: "Could not record this payment." }, { status: 500 });
  }
}
