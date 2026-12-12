import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { createAuth } from "@/app/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await createAuth().api.getSession({ headers: await headers() });
    if (!session || (session.user as typeof session.user & { role?: string }).role !== "admin") {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    const { id } = await context.params;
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
