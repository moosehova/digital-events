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

    const totals = await sql`
      SELECT
        COALESCE(SUM(amount_zmw) FILTER (WHERE status = 'paid'), 0)::text AS "revenueCollected",
        COUNT(*) FILTER (WHERE status = 'paid')::int AS "paidCount",
        COALESCE(SUM(amount_zmw) FILTER (WHERE status IN ('pending', 'processing')), 0)::text AS "pendingAmount",
        COUNT(*) FILTER (WHERE status IN ('pending', 'processing'))::int AS "pendingCount",
        COUNT(*) FILTER (WHERE status = 'failed')::int AS "failedCount",
        COALESCE(SUM(amount_zmw) FILTER (WHERE status = 'refunded'), 0)::text AS "refundedAmount",
        COUNT(*) FILTER (WHERE status = 'refunded')::int AS "refundedCount"
      FROM subscription_invoices
    `;

    const byPackage = await sql`
      SELECT package_tier AS "packageTier", COUNT(*)::int AS count, COALESCE(SUM(amount_zmw), 0)::text AS revenue
      FROM subscription_invoices WHERE status = 'paid'
      GROUP BY package_tier
      ORDER BY package_tier
    `;

    const distribution = await sql`
      SELECT package_tier AS "packageTier", COUNT(*)::int AS count
      FROM invitations
      GROUP BY package_tier
      ORDER BY package_tier
    `;

    return NextResponse.json({ totals: totals[0], byPackage, distribution });
  } catch (error) {
    console.error("Admin billing summary failed:", error);
    return NextResponse.json({ error: "Could not load billing summary." }, { status: 500 });
  }
}
