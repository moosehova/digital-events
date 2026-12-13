import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { requireEventAccess } from "@/app/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const access = await requireEventAccess(id);
    if (!access) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const sql = database();
    const rows = await sql`
      SELECT i.id::text AS id, i.slug, i.title, i.partner_one AS "partnerOne",
        i.partner_two AS "partnerTwo", i.event_date AS "eventDate",
        i.timezone, i.theme_id AS theme, i.status,
        i.ceremony_name AS "ceremonyName", i.ceremony_address AS "ceremonyAddress",
        i.reception_name AS "receptionName", i.reception_address AS "receptionAddress",
        i.map_url AS "mapUrl", i.story, i.programme, i.gift_details AS "giftDetails",
        i.music_url AS "musicUrl", i.allow_price_selection AS "allowPriceSelection",
        i.package_tier AS "packageTier", i.published_at AS "publishedAt",
        i.created_at AS "createdAt", i.updated_at AS "updatedAt",
        c.id::text AS "coupleId", c.display_name AS "coupleName",
        c.email, c.phone, c.status AS "coupleStatus"
      FROM invitations i
      INNER JOIN couples c ON c.id = i.couple_id
      WHERE i.id = ${id}::uuid
      LIMIT 1
    `;
    if (!rows.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    return NextResponse.json({ event: { ...rows[0], isAdmin: access.role === "admin" } });
  } catch (error) {
    console.error("Admin event details failed:", error);
    return NextResponse.json({ error: "Could not load event details." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const access = await requireEventAccess(id);
    if (!access) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const body = await request.json() as Record<string, unknown>;
    if (Object.keys(body).length === 1 && typeof body.status === "string") {
      const nextStatus = body.status;
      if (!["draft", "published", "archived"].includes(nextStatus)) return NextResponse.json({ error: "Choose a valid event status." }, { status: 400 });
      const sql = database();
      if (nextStatus === "published") {
        const ready = await sql`SELECT id FROM invitations WHERE id = ${id}::uuid AND LENGTH(TRIM(partner_one)) > 0 AND LENGTH(TRIM(partner_two)) > 0 AND event_date IS NOT NULL AND LENGTH(TRIM(slug)) > 0 LIMIT 1`;
        if (!ready.length) return NextResponse.json({ error: "Complete the couple names and wedding date before publishing." }, { status: 400 });
      }
      const rows = await sql`UPDATE invitations SET status = ${nextStatus}, published_at = CASE WHEN ${nextStatus} = 'published' THEN COALESCE(published_at, now()) ELSE NULL END, updated_at = now() WHERE id = ${id}::uuid RETURNING id::text AS id, slug, status, published_at AS "publishedAt"`;
      if (!rows.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
      await sql`UPDATE couples SET status = CASE WHEN ${nextStatus} = 'archived' THEN 'archived' WHEN ${nextStatus} = 'published' THEN 'active' ELSE 'onboarding' END, updated_at = now() WHERE id = (SELECT couple_id FROM invitations WHERE id = ${id}::uuid)`;
      return NextResponse.json({ event: rows[0] });
    }
    if (Object.keys(body).length === 1 && typeof body.packageTier === "string") {
      if (access.role !== "admin") return NextResponse.json({ error: "Only an administrator can change the package." }, { status: 403 });
      if (!["none", "basic", "standard", "premium"].includes(body.packageTier)) {
        return NextResponse.json({ error: "Choose a valid package." }, { status: 400 });
      }
      const sql = database();
      const rows = await sql`UPDATE invitations SET package_tier = ${body.packageTier}, updated_at = now() WHERE id = ${id}::uuid RETURNING id::text AS id, package_tier AS "packageTier"`;
      if (!rows.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
      return NextResponse.json({ event: rows[0] });
    }
    const partnerOne = typeof body.partnerOne === "string" ? body.partnerOne.trim() : "";
    const partnerTwo = typeof body.partnerTwo === "string" ? body.partnerTwo.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" && body.phone.trim() ? body.phone.trim() : null;
    const eventDate = typeof body.eventDate === "string" ? body.eventDate : "";
    const theme = typeof body.theme === "string" ? body.theme : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const ceremonyName = typeof body.ceremonyName === "string" && body.ceremonyName.trim() ? body.ceremonyName.trim() : null;
    const ceremonyAddress = typeof body.ceremonyAddress === "string" && body.ceremonyAddress.trim() ? body.ceremonyAddress.trim() : null;
    const receptionName = typeof body.receptionName === "string" && body.receptionName.trim() ? body.receptionName.trim() : null;
    const receptionAddress = typeof body.receptionAddress === "string" && body.receptionAddress.trim() ? body.receptionAddress.trim() : null;
    const mapUrl = typeof body.mapUrl === "string" && body.mapUrl.trim() ? body.mapUrl.trim() : null;
    const story = typeof body.story === "string" && body.story.trim() ? body.story.trim() : null;
    const musicUrl = typeof body.musicUrl === "string" && body.musicUrl.trim() ? body.musicUrl.trim() : null;

    if (!partnerOne || !partnerTwo || !email || !/^\S+@\S+\.\S+$/.test(email) || !eventDate || !toStoredEventDate(eventDate)) {
      return NextResponse.json({ error: "Enter both partner names, a valid contact email and a valid wedding date." }, { status: 400 });
    }
    if (!["royal", "ivory", "emerald", "chitenge", "blush", "sage"].includes(theme)) {
      return NextResponse.json({ error: "Choose a valid invitation theme." }, { status: 400 });
    }
    if (mapUrl && !/^https:\/\//i.test(mapUrl)) return NextResponse.json({ error: "Map link must start with https://." }, { status: 400 });

    const sql = database();
    // This PATCH is shared by forms that only post a subset of fields (e.g. event-details.tsx
    // never sends programme/giftDetails/musicUrl/allowPriceSelection): preserve whatever the
    // caller's body omits instead of overwriting it with an empty default.
    const current = await sql`SELECT programme, gift_details AS "giftDetails", music_url AS "musicUrl", allow_price_selection AS "allowPriceSelection" FROM invitations WHERE id = ${id}::uuid LIMIT 1`;
    if (!current.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    const programme = Array.isArray(body.programme) ? body.programme : current[0].programme;
    const giftDetails = body.giftDetails && typeof body.giftDetails === "object" && !Array.isArray(body.giftDetails)
      ? body.giftDetails
      : current[0].giftDetails;
    const resolvedMusicUrl = "musicUrl" in body ? musicUrl : current[0].musicUrl;
    const allowPriceSelection = "allowPriceSelection" in body ? body.allowPriceSelection === true : current[0].allowPriceSelection;

    const rows = await sql`
      WITH target AS (
        SELECT couple_id FROM invitations WHERE id = ${id}::uuid
      ), updated_couple AS (
        UPDATE couples
        SET display_name = ${partnerOne + " & " + partnerTwo},
            email = ${email}, phone = ${phone}, updated_at = now()
        WHERE id = (SELECT couple_id FROM target)
        RETURNING id
      )
      UPDATE invitations
      SET partner_one = ${partnerOne}, partner_two = ${partnerTwo},
          title = ${title || null}, event_date = ${toStoredEventDate(eventDate)},
          theme_id = ${theme}, ceremony_name = ${ceremonyName},
          ceremony_address = ${ceremonyAddress}, reception_name = ${receptionName},
          reception_address = ${receptionAddress}, map_url = ${mapUrl},
          story = ${story}, programme = ${JSON.stringify(programme)}::jsonb,
          gift_details = ${JSON.stringify(giftDetails)}::jsonb, music_url = ${resolvedMusicUrl}, allow_price_selection = ${allowPriceSelection}, updated_at = now()
      WHERE id = ${id}::uuid AND EXISTS (SELECT 1 FROM updated_couple)
      RETURNING id::text AS id, slug, status, updated_at AS "updatedAt"
    `;
    if (!rows.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    return NextResponse.json({ event: rows[0] });
  } catch (error) {
    console.error("Admin event save failed:", error);
    const message = error instanceof Error && error.message.toLowerCase().includes("unique")
      ? "That contact email is already assigned to another couple."
      : "Could not save event changes. Please check the details and try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
