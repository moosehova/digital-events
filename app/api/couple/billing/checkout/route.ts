import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { requireEventAccess, tierRank } from "@/app/lib/access";
import { initiateMobileMoneyCollection, initiateCardCollection } from "@/app/lib/lipila";
import { packagePrices } from "@/lib/site-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;
    const invitationId = typeof body.invitationId === "string" ? body.invitationId : "";
    const packageTier = typeof body.packageTier === "string" ? body.packageTier : "";
    const method = typeof body.method === "string" ? body.method : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (!["basic", "standard", "premium"].includes(packageTier)) {
      return NextResponse.json({ error: "Choose a valid package." }, { status: 400 });
    }
    if (!["mobile_money", "card"].includes(method)) {
      return NextResponse.json({ error: "Choose a valid payment method." }, { status: 400 });
    }

    const access = await requireEventAccess(invitationId);
    if (!access || access.role !== "couple") return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

    if (method === "mobile_money" && !/^2607\d{8}$/.test(phone)) {
      return NextResponse.json({ error: "Enter a valid Zambian mobile money number, e.g. 260971234567." }, { status: 400 });
    }

    const amountZmw = packagePrices[packageTier as keyof typeof packagePrices];
    const sql = database();

    const coupleRows = await sql`SELECT couple_id::text AS "coupleId", package_tier AS "packageTier" FROM invitations WHERE id = ${invitationId}::uuid LIMIT 1`;
    if (!coupleRows.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    const coupleId = coupleRows[0].coupleId as string;
    const currentTier = coupleRows[0].packageTier as string;

    // Never let a couple pay for a tier they already have or exceed — a downgrade or no-op
    // purchase would charge real money for nothing. This is a server-side check: the UI
    // already filters these out, but a direct API call must not be able to bypass it.
    if (tierRank[packageTier] <= tierRank[currentTier]) {
      return NextResponse.json({ error: `This wedding already has the ${currentTier} package or higher.` }, { status: 409 });
    }

    // Expire stale pending/processing invoices (older than 30 min) so a new attempt isn't blocked forever.
    await sql`
      UPDATE subscription_invoices SET status = 'cancelled', updated_at = now()
      WHERE invitation_id = ${invitationId}::uuid AND status IN ('pending', 'processing') AND created_at < now() - interval '30 minutes'
    `;

    const referenceId = crypto.randomUUID();
    let invoiceRows;
    try {
      invoiceRows = await sql`
        INSERT INTO subscription_invoices (invitation_id, couple_id, package_tier, amount_zmw, method, provider_reference_id, initiated_by)
        VALUES (${invitationId}::uuid, ${coupleId}::uuid, ${packageTier}, ${amountZmw}, ${method}, ${referenceId}, ${access.userId})
        RETURNING id::text AS id
      `;
    } catch {
      return NextResponse.json({ error: "You already have a payment in progress for this wedding. Please wait for it to complete, or try again in a few minutes." }, { status: 409 });
    }
    const invoiceId = invoiceRows[0].id as string;
    const baseUrl = process.env.BETTER_AUTH_URL || "https://digital-events.moosehova.workers.dev";
    const callbackUrl = `${baseUrl}/api/webhooks/lipila`;
    const narration = `Digital Events ${packageTier} package`;

    try {
      if (method === "mobile_money") {
        await initiateMobileMoneyCollection({ referenceId, amountZmw, phone, narration, email: access.email, callbackUrl });
        return NextResponse.json({ invoiceId, status: "pending", method, message: "Check your phone and approve the payment prompt." });
      }
      const [firstName, ...rest] = (typeof body.name === "string" ? body.name.trim() : access.email).split(" ");
      const result = await initiateCardCollection({
        referenceId, amountZmw, narration, callbackUrl,
        backUrl: `${baseUrl}/couple?payment=cancelled`,
        customer: { firstName: firstName || "Digital", lastName: rest.join(" ") || "Events", phone: phone || "260000000000", email: access.email, city: "Lusaka", country: "ZM", address: "N/A", zip: "10101" },
      });
      return NextResponse.json({ invoiceId, status: "pending", method, redirectUrl: result.cardRedirectionUrl });
    } catch (error) {
      await sql`UPDATE subscription_invoices SET status = 'failed', failure_reason = ${String(error)}, updated_at = now() WHERE id = ${invoiceId}::uuid`;
      console.error("Lipila checkout initiation failed:", error);
      return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 502 });
    }
  } catch (error) {
    console.error("Billing checkout failed:", error);
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }
}
