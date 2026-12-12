import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { createAuth } from "@/app/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await createAuth().api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const role = (session.user as typeof session.user & { role?: string }).role;
    if (role !== "admin") return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

    const { id } = await context.params;
    const body = await request.json() as { status?: string };
    if (!["draft", "published", "archived"].includes(body.status ?? "")) {
      return NextResponse.json({ error: "Choose a valid event status." }, { status: 400 });
    }
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("Database connection is not configured.");
    const sql = neon(url);
    const rows = await sql`
      UPDATE invitations
      SET status = ${body.status},
          published_at = CASE
            WHEN ${body.status} = 'published' THEN COALESCE(published_at, now())
            ELSE published_at
          END,
          updated_at = now()
      WHERE id = ${id}::uuid
      RETURNING id::text AS id, status, published_at AS "publishedAt"
    `;
    if (!rows.length) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    return NextResponse.json({ event: rows[0] });
  } catch (error) {
    console.error("Admin event update failed:", error);
    return NextResponse.json({ error: "Could not update this event." }, { status: 500 });
  }
}
