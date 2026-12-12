import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

// Public, read-only: lets the registration page show "You're joining <couple>'s wedding" context
// before the person signs up. Never reveals anything beyond the couple's display name.
export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await context.params;
    const sql = database();
    const rows = await sql`
      SELECT c.display_name AS "coupleName", i.email
      FROM couple_invites i
      JOIN couples c ON c.id = i.couple_id
      WHERE i.token = ${token} AND i.status = 'pending' AND i.expires_at > now()
      LIMIT 1
    `;
    if (!rows.length) return NextResponse.json({ error: "This invitation link has expired or was already used." }, { status: 410 });
    return NextResponse.json({ coupleName: rows[0].coupleName, email: rows[0].email });
  } catch (error) {
    console.error("Invite lookup failed:", error);
    return NextResponse.json({ error: "Could not load this invitation." }, { status: 500 });
  }
}
