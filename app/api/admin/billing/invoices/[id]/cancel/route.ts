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

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const access = await requireSession();
    if (!access || access.role !== "admin") return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const sql = database();
    const rows = await sql`
      UPDATE subscription_invoices SET status = 'cancelled', updated_at = now()
      WHERE id = ${id}::uuid AND status IN ('pending', 'processing')
      RETURNING id::text AS id
    `;
    if (!rows.length) return NextResponse.json({ error: "Only a pending invoice can be cancelled." }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin invoice cancel failed:", error);
    return NextResponse.json({ error: "Could not cancel this invoice." }, { status: 500 });
  }
}
