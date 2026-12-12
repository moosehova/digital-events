import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const body = await request.json() as Record<string, unknown>;
    const guestName = typeof body.guestName === "string" ? body.guestName.trim().slice(0, 120) : "";
    const response = body.response;
    const guestCount = Number(body.guestCount);
    if (!guestName || !["accepted", "declined"].includes(String(response))) {
      return NextResponse.json({ error: "Enter your name and choose whether you can attend." }, { status: 400 });
    }
    if (!Number.isInteger(guestCount) || guestCount < 0 || guestCount > 6 || (response === "accepted" && guestCount < 1) || (response === "declined" && guestCount !== 0)) {
      return NextResponse.json({ error: "Please enter a valid guest count." }, { status: 400 });
    }
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) throw new Error("Database connection is not configured.");
    const sql = neon(databaseUrl);
    const rows = await sql`
      INSERT INTO rsvps (invitation_id, guest_name, response, guest_count)
      SELECT id, ${guestName}, ${response}, ${guestCount}
      FROM invitations
      WHERE slug = ${slug} AND status = 'published'
      RETURNING id
    `;
    if (!rows.length) return NextResponse.json({ error: "This invitation is not accepting replies." }, { status: 404 });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Public RSVP submission failed:", error);
    return NextResponse.json({ error: "We couldn't save your reply. Please try again." }, { status: 500 });
  }
}
