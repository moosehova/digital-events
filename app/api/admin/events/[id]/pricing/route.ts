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
      SELECT id::text AS id, name, amount_zmw::text AS "amountZmw", is_active AS "isActive",
        created_at AS "createdAt"
      FROM event_pricing_options WHERE invitation_id = ${id}::uuid
      ORDER BY created_at ASC
    `;
    return NextResponse.json({ pricingOptions: rows });
  } catch (error) {
    console.error("Event pricing list failed:", error);
    return NextResponse.json({ error: "Could not load event pricing." }, { status: 500 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const body = await request.json() as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
    const amount = typeof body.amountZmw === "string" || typeof body.amountZmw === "number" ? String(body.amountZmw) : "";
    if (!name || !/^\d{1,8}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
      return NextResponse.json({ error: "Enter a price name and a positive ZMW amount (up to 2 decimal places)." }, { status: 400 });
    }
    const sql = database();
    const rows = await sql`
      INSERT INTO event_pricing_options (invitation_id, name, amount_zmw)
      SELECT id, ${name}, ${amount}::numeric FROM invitations WHERE id = ${id}::uuid
      RETURNING id::text AS id, name, amount_zmw::text AS "amountZmw", is_active AS "isActive"
    `;
    if (!rows.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    return NextResponse.json({ pricingOption: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Event pricing create failed:", error);
    return NextResponse.json({ error: "Could not create event pricing." }, { status: 500 });
  }
}
