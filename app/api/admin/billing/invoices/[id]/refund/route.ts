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

// Records a refund as a financial fact only. Deliberately never touches invitations.package_tier
// in either direction — a refunded wedding keeps whatever access it already has unless an admin
// separately and explicitly changes its package.
export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const access = await requireSession();
    if (!access || access.role !== "admin") return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const sql = database();
    const rows = await sql`
      UPDATE subscription_invoices SET status = 'refunded', updated_at = now()
      WHERE id = ${id}::uuid AND status = 'paid'
      RETURNING id::text AS id
    `;
    if (!rows.length) return NextResponse.json({ error: "Only a paid invoice can be refunded." }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin invoice refund failed:", error);
    return NextResponse.json({ error: "Could not record this refund." }, { status: 500 });
  }
}
