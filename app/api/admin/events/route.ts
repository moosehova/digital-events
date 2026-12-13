import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { requireSession } from "@/app/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedThemes = new Set(["royal", "ivory", "emerald", "chitenge", "blush", "sage"]);

function toStoredEventDate(value: string) {
  const hasOffset = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);
  const normalized = hasOffset ? value : `${value}+02:00`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

export async function GET() {
  try {
    const access = await requireSession();
    if (!access) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const sql = database();
    const rows = access.role === "admin"
      ? await sql`
        SELECT
          i.id::text AS id,
          i.slug,
          i.title,
          i.partner_one AS "partnerOne",
          i.partner_two AS "partnerTwo",
          i.event_date AS "eventDate",
          i.theme_id AS theme,
          i.status,
          i.ceremony_name AS "ceremonyName",
          i.package_tier AS "packageTier",
          c.display_name AS "coupleName",
          c.email AS "contactEmail",
          c.phone AS "contactPhone",
          i.created_at AS "createdAt",
          (SELECT count(*)::int FROM invitation_guests g WHERE g.invitation_id = i.id AND g.archived_at IS NULL) AS "guestCount",
          (SELECT count(*)::int FROM rsvps r WHERE r.invitation_id = i.id) AS "rsvpCount",
          (SELECT count(*)::int FROM rsvps r WHERE r.invitation_id = i.id AND r.response = 'accepted') AS "rsvpAccepted",
          (SELECT count(*)::int FROM rsvps r WHERE r.invitation_id = i.id AND r.response = 'declined') AS "rsvpDeclined"
        FROM invitations i
        INNER JOIN couples c ON c.id = i.couple_id
        ORDER BY i.event_date ASC
      `
      : await sql`
        SELECT
          i.id::text AS id,
          i.slug,
          i.title,
          i.partner_one AS "partnerOne",
          i.partner_two AS "partnerTwo",
          i.event_date AS "eventDate",
          i.theme_id AS theme,
          i.status,
          i.ceremony_name AS "ceremonyName",
          i.package_tier AS "packageTier",
          c.display_name AS "coupleName",
          c.email AS "contactEmail",
          c.phone AS "contactPhone",
          i.created_at AS "createdAt",
          (SELECT count(*)::int FROM invitation_guests g WHERE g.invitation_id = i.id AND g.archived_at IS NULL) AS "guestCount",
          (SELECT count(*)::int FROM rsvps r WHERE r.invitation_id = i.id) AS "rsvpCount",
          (SELECT count(*)::int FROM rsvps r WHERE r.invitation_id = i.id AND r.response = 'accepted') AS "rsvpAccepted",
          (SELECT count(*)::int FROM rsvps r WHERE r.invitation_id = i.id AND r.response = 'declined') AS "rsvpDeclined"
        FROM invitations i
        INNER JOIN couples c ON c.id = i.couple_id
        WHERE i.couple_id = ANY(${access.coupleIds}::uuid[])
        ORDER BY i.event_date ASC
      `;
    return NextResponse.json({ events: rows });
  } catch (error) {
    console.error("Admin events list failed:", error);
    return NextResponse.json({ error: "Could not load events." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const access = await requireSession();
    if (!access || access.role !== "admin") return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const body = await request.json() as Record<string, unknown>;
    const partnerOne = typeof body.partnerOne === "string" ? body.partnerOne.trim() : "";
    const partnerTwo = typeof body.partnerTwo === "string" ? body.partnerTwo.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : null;
    const eventDate = typeof body.eventDate === "string" ? body.eventDate : "";
    const theme = typeof body.theme === "string" ? body.theme : "ivory";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const ceremonyName = typeof body.ceremonyName === "string" ? body.ceremonyName.trim() : null;
    const ceremonyAddress = typeof body.ceremonyAddress === "string" ? body.ceremonyAddress.trim() : null;

    if (!partnerOne || !partnerTwo || !email || !/^\S+@\S+\.\S+$/.test(email) || !eventDate || !toStoredEventDate(eventDate)) {
      return NextResponse.json({ error: "Enter both partner names, a valid contact email and a valid wedding date." }, { status: 400 });
    }
    if (!allowedThemes.has(theme)) return NextResponse.json({ error: "Choose a valid invitation theme." }, { status: 400 });

    const sql = database();
    const slugBase = `${partnerOne}-and-${partnerTwo}`
      .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "wedding";
    const slug = `${slugBase}-${crypto.randomUUID().slice(0, 8)}`;
    const coupleName = `${partnerOne} & ${partnerTwo}`;

    const rows = await sql`
      WITH new_couple AS (
        INSERT INTO couples (display_name, email, phone, status)
        VALUES (${coupleName}, ${email}, ${phone}, 'onboarding')
        RETURNING id
      )
      INSERT INTO invitations (
        couple_id, slug, theme_id, title, partner_one, partner_two,
        event_date, timezone, ceremony_name, ceremony_address, status
      )
      SELECT id, ${slug}, ${theme}, ${title || null}, ${partnerOne}, ${partnerTwo},
        ${toStoredEventDate(eventDate)}, 'Africa/Lusaka',
        ${ceremonyName}, ${ceremonyAddress}, 'draft'
      FROM new_couple
      RETURNING id::text AS id, slug, title, partner_one AS "partnerOne",
        partner_two AS "partnerTwo", event_date AS "eventDate",
        theme_id AS theme, status
    `;
    return NextResponse.json({ event: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Admin event creation failed:", error);
    const message = error instanceof Error && error.message.includes("unique")
      ? "A couple with this email address already exists. Use their existing record or a different email."
      : "Could not create this event. Please check the details and try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
