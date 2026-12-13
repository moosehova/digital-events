import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { requireEventAccess, hasPackageTier } from "@/app/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const access = await requireEventAccess(id);
    if (!access) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) throw new Error("Database connection is not configured.");
    const sql = neon(databaseUrl);

    // Every package tier is a paid product, including Basic (shareable link + RSVP collection).
    // A wedding that hasn't purchased a package yet cannot go live, except admins publishing a
    // comped/demo wedding on the couple's behalf.
    if (access.role !== "admin") {
      const tierRows = await sql`SELECT package_tier AS "packageTier" FROM invitations WHERE id = ${id}::uuid`;
      if (!tierRows.length) return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
      if (!hasPackageTier(tierRows[0].packageTier as string, "basic")) {
        return NextResponse.json({ error: "Purchase a package before publishing your invitation." }, { status: 402 });
      }
    }

    const rows = await sql`
      UPDATE invitations
      SET status = 'published', published_at = COALESCE(published_at, now()), updated_at = now()
      WHERE id = ${id}::uuid
        AND partner_one <> '' AND partner_two <> ''
        AND event_date IS NOT NULL
      RETURNING slug, status, published_at AS "publishedAt"
    `;
    if (!rows.length) return NextResponse.json({ error: "Invitation not found or missing required details." }, { status: 404 });
    await sql`UPDATE couples SET status = 'active', updated_at = now() WHERE id = (SELECT couple_id FROM invitations WHERE id = ${id}::uuid)`;
    return NextResponse.json({ event: rows[0] });
  } catch (error) {
    console.error("Invitation publish failed:", error);
    return NextResponse.json({ error: "Could not publish this invitation." }, { status: 500 });
  }
}
