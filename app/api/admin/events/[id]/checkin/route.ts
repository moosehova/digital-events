import { NextResponse } from "next/server";
import { neon, NeonQueryFunction } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { createAuth } from "@/app/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireAdmin() {
  const session = await createAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = session.user as typeof session.user & { role?: string };
  return user.role === "admin" ? user : null;
}
function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

async function loadEvent(sql: NeonQueryFunction<false, false>, id: string) {
  const rows = await sql`SELECT id::text AS id, slug, status, package_tier AS "packageTier" FROM invitations WHERE id = ${id}::uuid LIMIT 1`;
  return rows[0] as { id: string; slug: string; status: string; packageTier: string } | undefined;
}

async function performCheckIn(sql: NeonQueryFunction<false, false>, invitationId: string, guestId: string, performedBy: string) {
  const guest = await sql`
    SELECT g.id::text AS id, g.full_name AS "fullName", g.max_guests AS "maxGuests",
      g.checked_in_at AS "checkedInAt", g.checked_in_by AS "checkedInBy",
      r.response, r.guest_count AS "guestCount"
    FROM invitation_guests g LEFT JOIN rsvps r ON r.guest_id = g.id
    WHERE g.id = ${guestId}::uuid AND g.invitation_id = ${invitationId}::uuid AND g.archived_at IS NULL
  `;
  if (!guest.length) return { status: 404 as const, body: { error: "Guest not found for this event." } };
  const found = guest[0];
  if (found.checkedInAt) {
    await sql`INSERT INTO guest_checkin_events (invitation_id, guest_id, event_type, performed_by) VALUES (${invitationId}::uuid, ${guestId}::uuid, 'duplicate_scan', ${performedBy})`;
    return { status: 409 as const, body: { error: "Already checked in.", duplicate: true, guest: { fullName: found.fullName, checkedInAt: found.checkedInAt, checkedInBy: found.checkedInBy } } };
  }
  const seats = found.response === "accepted" && Number(found.guestCount) > 0 ? Number(found.guestCount) : Number(found.maxGuests) || 1;
  const updated = await sql`
    UPDATE invitation_guests SET checked_in_at = now(), checked_in_seats = ${seats}, checked_in_by = ${performedBy}
    WHERE id = ${guestId}::uuid AND checked_in_at IS NULL
    RETURNING id::text AS id, full_name AS "fullName", checked_in_at AS "checkedInAt", checked_in_seats AS "checkedInSeats"
  `;
  if (!updated.length) {
    await sql`INSERT INTO guest_checkin_events (invitation_id, guest_id, event_type, performed_by) VALUES (${invitationId}::uuid, ${guestId}::uuid, 'duplicate_scan', ${performedBy})`;
    return { status: 409 as const, body: { error: "Already checked in.", duplicate: true } };
  }
  await sql`INSERT INTO guest_checkin_events (invitation_id, guest_id, event_type, seats, performed_by) VALUES (${invitationId}::uuid, ${guestId}::uuid, 'checked_in', ${seats}, ${performedBy})`;
  return { status: 200 as const, body: { guest: updated[0] } };
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const sql = database();
    const event = await loadEvent(sql, id);
    if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    if (event.packageTier !== "premium") {
      return NextResponse.json({ event, error: "QR check-in is a Premium feature. Upgrade this event's package in Event details to turn it on." }, { status: 403 });
    }
    const guests = await sql`
      SELECT g.id::text AS id, g.full_name AS "fullName", g.max_guests AS "maxGuests",
        g.checkin_token AS "checkinToken", g.checked_in_at AS "checkedInAt",
        g.checked_in_seats AS "checkedInSeats", g.checked_in_by AS "checkedInBy",
        r.response, r.guest_count AS "guestCount"
      FROM invitation_guests g LEFT JOIN rsvps r ON r.guest_id = g.id
      WHERE g.invitation_id = ${id}::uuid AND g.archived_at IS NULL
      ORDER BY g.full_name ASC
    `;
    const totals = guests.reduce((acc, g) => {
      acc.totalGuests += 1;
      const expected = g.response === "accepted" && Number(g.guestCount) > 0 ? Number(g.guestCount) : 0;
      acc.expectedSeats += expected;
      if (g.checkedInAt) { acc.checkedInGuests += 1; acc.checkedInSeats += Number(g.checkedInSeats) || 0; }
      return acc;
    }, { totalGuests: 0, expectedSeats: 0, checkedInGuests: 0, checkedInSeats: 0 });
    return NextResponse.json({ event, guests, totals });
  } catch (error) {
    console.error("Check-in list failed:", error);
    return NextResponse.json({ error: "Could not load check-in data." }, { status: 500 });
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    if (!admin) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const body = await request.json() as Record<string, unknown>;
    const sql = database();
    const event = await loadEvent(sql, id);
    if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    if (event.packageTier !== "premium") return NextResponse.json({ error: "QR check-in is a Premium feature for this event." }, { status: 403 });

    const action = body.action;
    if (action === "reverse") {
      const guestId = typeof body.guestId === "string" ? body.guestId : "";
      const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 300) || null : null;
      const reversed = await sql`
        UPDATE invitation_guests SET checked_in_at = NULL, checked_in_seats = NULL, checked_in_by = NULL
        WHERE id = ${guestId}::uuid AND invitation_id = ${id}::uuid AND checked_in_at IS NOT NULL
        RETURNING id::text AS id
      `;
      if (!reversed.length) return NextResponse.json({ error: "Guest is not currently checked in." }, { status: 409 });
      await sql`INSERT INTO guest_checkin_events (invitation_id, guest_id, event_type, performed_by, notes) VALUES (${id}::uuid, ${guestId}::uuid, 'reversed', ${admin.email}, ${reason})`;
      return NextResponse.json({ success: true });
    }

    if (event.status !== "published") return NextResponse.json({ error: "This event must be published before guests can check in." }, { status: 409 });

    if (action === "scan") {
      const token = typeof body.token === "string" ? body.token.trim() : "";
      if (!/^[a-f0-9]{32,128}$/.test(token)) return NextResponse.json({ error: "That QR code isn't recognised." }, { status: 400 });
      const guest = await sql`SELECT id::text AS id FROM invitation_guests WHERE checkin_token = ${token} AND invitation_id = ${id}::uuid AND archived_at IS NULL`;
      if (!guest.length) return NextResponse.json({ error: "That QR code doesn't match a guest on this event." }, { status: 404 });
      const result = await performCheckIn(sql, id, guest[0].id, admin.email);
      return NextResponse.json(result.body, { status: result.status });
    }
    if (action === "manual") {
      const guestId = typeof body.guestId === "string" ? body.guestId : "";
      if (!guestId) return NextResponse.json({ error: "Choose a guest." }, { status: 400 });
      const result = await performCheckIn(sql, id, guestId, admin.email);
      return NextResponse.json(result.body, { status: result.status });
    }
    return NextResponse.json({ error: "Unknown check-in action." }, { status: 400 });
  } catch (error) {
    console.error("Check-in action failed:", error);
    return NextResponse.json({ error: "Could not process this check-in." }, { status: 500 });
  }
}
