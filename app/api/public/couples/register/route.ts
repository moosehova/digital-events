import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { createAuth } from "@/app/lib/auth";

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

// Provisions a couple profile for the *already authenticated and verified* current user — this
// is the step right after email verification, not a general signup endpoint. Idempotent: if the
// user already belongs to a couple, just return it instead of creating a second one.
export async function POST(request: Request) {
  try {
    const session = await createAuth().api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    if (!session.user.emailVerified) return NextResponse.json({ error: "Please verify your email first." }, { status: 403 });

    const sql = database();
    const existing = await sql`SELECT couple_id::text AS "coupleId" FROM couple_members WHERE user_id = ${session.user.id} AND status = 'active' LIMIT 1`;
    if (existing.length) return NextResponse.json({ coupleId: existing[0].coupleId, alreadyProvisioned: true });

    const body = await request.json() as Record<string, unknown>;
    const partnerOne = typeof body.partnerOne === "string" ? body.partnerOne.trim() : "";
    const partnerTwo = typeof body.partnerTwo === "string" ? body.partnerTwo.trim() : "";
    const phone = typeof body.phone === "string" && body.phone.trim() ? body.phone.trim() : null;
    const eventDate = typeof body.eventDate === "string" ? body.eventDate : "";
    const theme = typeof body.theme === "string" ? body.theme : "ivory";

    if (!partnerOne || !partnerTwo || !eventDate || !toStoredEventDate(eventDate)) {
      return NextResponse.json({ error: "Enter both partner names and a valid wedding date." }, { status: 400 });
    }
    if (!allowedThemes.has(theme)) return NextResponse.json({ error: "Choose a valid invitation theme." }, { status: 400 });

    const slugBase = `${partnerOne}-and-${partnerTwo}`
      .normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "wedding";
    const slug = `${slugBase}-${crypto.randomUUID().slice(0, 8)}`;
    const coupleName = `${partnerOne} & ${partnerTwo}`;

    const rows = await sql`
      WITH new_couple AS (
        INSERT INTO couples (display_name, email, phone, status)
        VALUES (${coupleName}, ${session.user.email}, ${phone}, 'onboarding')
        RETURNING id
      ), new_invitation AS (
        INSERT INTO invitations (couple_id, slug, theme_id, partner_one, partner_two, event_date, timezone, status)
        SELECT id, ${slug}, ${theme}, ${partnerOne}, ${partnerTwo}, ${toStoredEventDate(eventDate)}, 'Africa/Lusaka', 'draft'
        FROM new_couple
        RETURNING id::text AS id, couple_id
      ), membership AS (
        INSERT INTO couple_members (couple_id, user_id, member_role, status)
        SELECT couple_id, ${session.user.id}, 'owner', 'active' FROM new_invitation
      )
      SELECT id AS "invitationId", couple_id::text AS "coupleId" FROM new_invitation
    `;

    await sql`UPDATE "user" SET role = 'couple' WHERE id = ${session.user.id}`;

    return NextResponse.json({ invitationId: rows[0].invitationId, coupleId: rows[0].coupleId });
  } catch (error) {
    console.error("Couple registration failed:", error);
    return NextResponse.json({ error: "Could not create your wedding. Please try again." }, { status: 500 });
  }
}
