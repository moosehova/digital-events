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

export async function PATCH(request: Request, context: { params: Promise<{ id: string; guestId: string }> }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id, guestId } = await context.params;
    const body = await request.json() as Record<string, unknown>;
    const fullName = typeof body.fullName === "string" ? body.fullName.trim().slice(0, 120) : "";
    const email = typeof body.email === "string" && body.email.trim() ? body.email.trim().toLowerCase().slice(0, 254) : null;
    const phone = typeof body.phone === "string" && body.phone.trim() ? body.phone.trim().slice(0, 40) : null;
    const maxGuests = Number(body.maxGuests);
    if (!fullName || !Number.isInteger(maxGuests) || maxGuests < 1 || maxGuests > 20) return NextResponse.json({ error: "Enter a name and guest allowance between 1 and 20." }, { status: 400 });
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    const sql = database();
    const rows = await sql`
      UPDATE invitation_guests g
      SET full_name = ${fullName}, email = ${email}, phone = ${phone}, max_guests = ${maxGuests}
      WHERE g.id = ${guestId}::uuid AND g.invitation_id = ${id}::uuid AND g.archived_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM rsvps r WHERE r.guest_id = g.id AND r.response = 'accepted' AND r.guest_count > ${maxGuests})
      RETURNING g.id::text AS id, g.full_name AS "fullName", g.email, g.phone, g.invite_code AS "inviteCode", g.max_guests AS "maxGuests"
    `;
    if (!rows.length) {
      const existing = await sql`SELECT id FROM invitation_guests WHERE id = ${guestId}::uuid AND invitation_id = ${id}::uuid AND archived_at IS NULL`;
      if (!existing.length) return NextResponse.json({ error: "Guest not found." }, { status: 404 });
      return NextResponse.json({ error: "The allowance cannot be lower than the number of guests already confirmed. Update the RSVP first." }, { status: 409 });
    }
    return NextResponse.json({ guest: rows[0] });
  } catch (error) {
    console.error("Guest invitation update failed:", error);
    return NextResponse.json({ error: "Could not update this guest." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string; guestId: string }> }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id, guestId } = await context.params;
    const sql = database();
    const rows = await sql`UPDATE invitation_guests SET archived_at = now() WHERE id = ${guestId}::uuid AND invitation_id = ${id}::uuid AND archived_at IS NULL RETURNING id`;
    if (!rows.length) return NextResponse.json({ error: "Guest not found." }, { status: 404 });
    return NextResponse.json({ success: true, archived: true });
  } catch (error) {
    console.error("Guest invitation delete failed:", error);
    return NextResponse.json({ error: "Could not remove this guest." }, { status: 500 });
  }
}
