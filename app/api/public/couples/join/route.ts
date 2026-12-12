import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { createAuth } from "@/app/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

// Accepts a pending couple_invites token for the *already authenticated and verified* current
// user, attaching them as a 'partner' member of that existing couple. Idempotent in the same way
// as /api/public/couples/register.
export async function POST(request: Request) {
  try {
    const session = await createAuth().api.getSession({ headers: await headers() });
    if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    if (!session.user.emailVerified) return NextResponse.json({ error: "Please verify your email first." }, { status: 403 });

    const sql = database();
    const existing = await sql`SELECT couple_id::text AS "coupleId" FROM couple_members WHERE user_id = ${session.user.id} AND status = 'active' LIMIT 1`;
    if (existing.length) return NextResponse.json({ coupleId: existing[0].coupleId, alreadyProvisioned: true });

    const body = await request.json() as Record<string, unknown>;
    const token = typeof body.token === "string" ? body.token.trim() : "";
    if (!token) return NextResponse.json({ error: "This invitation link is invalid." }, { status: 400 });

    const invite = await sql`
      SELECT id::text AS id, couple_id::text AS "coupleId", email
      FROM couple_invites
      WHERE token = ${token} AND status = 'pending' AND expires_at > now()
      LIMIT 1
    `;
    if (!invite.length) return NextResponse.json({ error: "This invitation link has expired or was already used." }, { status: 410 });
    if (invite[0].email.toLowerCase() !== session.user.email.toLowerCase()) {
      return NextResponse.json({ error: "This invitation was sent to a different email address." }, { status: 403 });
    }

    const rows = await sql`
      WITH membership AS (
        INSERT INTO couple_members (couple_id, user_id, member_role, status)
        VALUES (${invite[0].coupleId}::uuid, ${session.user.id}, 'partner', 'active')
        ON CONFLICT (couple_id, user_id) DO UPDATE SET status = 'active'
        RETURNING couple_id
      ), accepted AS (
        UPDATE couple_invites SET status = 'accepted', accepted_at = now() WHERE id = ${invite[0].id}::uuid
      )
      SELECT couple_id::text AS "coupleId" FROM membership
    `;
    await sql`UPDATE "user" SET role = 'couple' WHERE id = ${session.user.id}`;

    return NextResponse.json({ coupleId: rows[0].coupleId });
  } catch (error) {
    console.error("Couple invite acceptance failed:", error);
    return NextResponse.json({ error: "Could not join this wedding account. Please try again." }, { status: 500 });
  }
}
