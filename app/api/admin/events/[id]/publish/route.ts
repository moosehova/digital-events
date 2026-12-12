import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { requireEventAccess } from "@/app/lib/access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!(await requireEventAccess(id))) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) throw new Error("Database connection is not configured.");
    const sql = neon(databaseUrl);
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
