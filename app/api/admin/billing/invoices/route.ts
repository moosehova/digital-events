import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { requireSession } from "@/app/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

export async function GET() {
  try {
    const access = await requireSession();
    if (!access || access.role !== "admin") return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const sql = database();
    const rows = await sql`
      SELECT si.id::text AS id, si.invitation_id::text AS "invitationId", si.package_tier AS "packageTier",
        si.amount_zmw::text AS "amountZmw", si.currency, si.method, si.status, si.failure_reason AS "failureReason",
        si.paid_at AS "paidAt", si.created_at AS "createdAt",
        c.display_name AS "coupleName", c.email AS "coupleEmail"
      FROM subscription_invoices si
      JOIN couples c ON c.id = si.couple_id
      ORDER BY si.created_at DESC
      LIMIT 200
    `;
    return NextResponse.json({ invoices: rows });
  } catch (error) {
    console.error("Admin billing list failed:", error);
    return NextResponse.json({ error: "Could not load invoices." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const access = await requireSession();
    if (!access || access.role !== "admin") return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const body = await request.json() as Record<string, unknown>;
    const invitationId = typeof body.invitationId === "string" ? body.invitationId : "";
    const packageTier = typeof body.packageTier === "string" ? body.packageTier : "";
    const amountZmw = typeof body.amountZmw === "number" || typeof body.amountZmw === "string" ? String(body.amountZmw) : "";
    if (!["basic", "standard", "premium"].includes(packageTier) || !/^\d{1,8}(\.\d{1,2})?$/.test(amountZmw)) {
      return NextResponse.json({ error: "Enter a valid package and amount." }, { status: 400 });
    }
    const sql = database();
    const coupleRows = await sql`SELECT couple_id::text AS "coupleId" FROM invitations WHERE id = ${invitationId}::uuid`;
    if (!coupleRows.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    const rows = await sql`
      INSERT INTO subscription_invoices (invitation_id, couple_id, package_tier, amount_zmw, method, status, provider_reference_id, initiated_by)
      VALUES (${invitationId}::uuid, ${coupleRows[0].coupleId}::uuid, ${packageTier}, ${amountZmw}::numeric, 'manual', 'pending', ${crypto.randomUUID()}, ${access.userId})
      RETURNING id::text AS id
    `;
    return NextResponse.json({ invoiceId: rows[0].id }, { status: 201 });
  } catch (error) {
    console.error("Admin manual invoice create failed:", error);
    return NextResponse.json({ error: "Could not create invoice." }, { status: 500 });
  }
}
