import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { createAuth } from "@/app/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireAdmin() {
  const session = await createAuth().api.getSession({ headers: await headers() });
  if (!session) return false;
  return (session.user as typeof session.user & { role?: string }).role === "admin";
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) throw new Error("Database connection is not configured.");
    const sql = neon(databaseUrl);
    const invitations = await sql`SELECT id::text AS id, slug, title, partner_one AS "partnerOne", partner_two AS "partnerTwo", status FROM invitations WHERE id = ${id}::uuid LIMIT 1`;
    if (!invitations.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    const rows = await sql`
      SELECT id::text AS id, guest_name AS "guestName", response,
        guest_count AS "guestCount", message,
        submitted_at AS "submittedAt", guest_id::text AS "guestId"
      FROM rsvps
      WHERE invitation_id = ${id}::uuid
      ORDER BY submitted_at DESC
    `;
    const counts = rows.reduce((total, row) => {
      total.total += 1;
      if (row.response === "accepted") { total.accepted += 1; total.attending += Number(row.guestCount) || 0; }
      else if (row.response === "declined") total.declined += 1;
      else if (row.response === "maybe") total.maybe += 1;
      return total;
    }, { total: 0, accepted: 0, declined: 0, maybe: 0, attending: 0 });
    return NextResponse.json({ event: invitations[0], counts, responses: rows });
  } catch (error) {
    console.error("Admin RSVP list failed:", error);
    return NextResponse.json({ error: "Could not load guest replies." }, { status: 500 });
  }
}
