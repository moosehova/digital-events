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
function makeCode() {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const sql = database();
    const event = await sql`SELECT id::text AS id, slug, status FROM invitations WHERE id = ${id}::uuid LIMIT 1`;
    if (!event.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    const guests = await sql`
      SELECT g.id::text AS id, g.full_name AS "fullName", g.email, g.phone,
        g.invite_code AS "inviteCode", g.max_guests AS "maxGuests",
        g.created_at AS "createdAt", r.response, r.guest_count AS "guestCount",
        r.submitted_at AS "respondedAt", po.name AS "selectedPriceName", po.amount_zmw::text AS "selectedPriceAmountZmw"
      FROM invitation_guests g
      LEFT JOIN rsvps r ON r.guest_id = g.id
      LEFT JOIN event_pricing_options po ON po.id = r.pricing_option_id
      WHERE g.invitation_id = ${id}::uuid AND g.archived_at IS NULL
      ORDER BY g.created_at DESC
    `;
    const counts = guests.reduce((acc, guest) => {
      acc.total += 1;
      if (guest.response) acc.responded += 1;
      else acc.pending += 1;
      if (guest.response === "accepted") { acc.accepted += 1; acc.attending += Number(guest.guestCount) || 0; }
      if (guest.response === "declined") acc.declined += 1;
      return acc;
    }, { total: 0, responded: 0, pending: 0, accepted: 0, declined: 0, attending: 0 });
    return NextResponse.json({ event: event[0], guests, counts });
  } catch (error) {
    console.error("Guest invitation list failed:", error);
    return NextResponse.json({ error: "Could not load invitation guests." }, { status: 500 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const body = await request.json() as Record<string, unknown>;
    const fullName = typeof body.fullName === "string" ? body.fullName.trim().slice(0, 120) : "";
    const email = typeof body.email === "string" && body.email.trim() ? body.email.trim().toLowerCase().slice(0, 254) : null;
    const phone = typeof body.phone === "string" && body.phone.trim() ? body.phone.trim().slice(0, 40) : null;
    const maxGuests = Number(body.maxGuests ?? 1);
    if (!fullName || !Number.isInteger(maxGuests) || maxGuests < 1 || maxGuests > 20) {
      return NextResponse.json({ error: "Enter a guest name and a guest allowance between 1 and 20." }, { status: 400 });
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    const sql = database();
    const code = makeCode();
    const checkinToken = makeCode() + makeCode();
    const rows = await sql`
      INSERT INTO invitation_guests (invitation_id, full_name, email, phone, invite_code, max_guests, checkin_token)
      SELECT id, ${fullName}, ${email}, ${phone}, ${code}, ${maxGuests}, ${checkinToken}
      FROM invitations WHERE id = ${id}::uuid
      RETURNING id::text AS id, full_name AS "fullName", email, phone,
        invite_code AS "inviteCode", max_guests AS "maxGuests", created_at AS "createdAt"
    `;
    if (!rows.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    return NextResponse.json({ guest: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Guest invitation create failed:", error);
    return NextResponse.json({ error: "Could not add this guest." }, { status: 500 });
  }
}
