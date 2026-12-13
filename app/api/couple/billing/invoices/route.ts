import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { requireEventAccess } from "@/app/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

export async function GET(request: Request) {
  try {
    const invitationId = new URL(request.url).searchParams.get("invitationId") || "";
    const access = await requireEventAccess(invitationId);
    if (!access) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const sql = database();
    const rows = await sql`
      SELECT id::text AS id, package_tier AS "packageTier", amount_zmw::text AS "amountZmw", currency,
        method, status, failure_reason AS "failureReason", paid_at AS "paidAt", created_at AS "createdAt"
      FROM subscription_invoices WHERE invitation_id = ${invitationId}::uuid
      ORDER BY created_at DESC
    `;
    return NextResponse.json({ invoices: rows });
  } catch (error) {
    console.error("Billing invoice list failed:", error);
    return NextResponse.json({ error: "Could not load invoices." }, { status: 500 });
  }
}
