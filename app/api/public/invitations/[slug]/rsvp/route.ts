import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const body = await request.json() as Record<string, unknown>;
    const invitationCode = typeof body.invitationCode === "string" ? body.invitationCode : "";
    const response = body.response;
    const guestCount = Number(body.guestCount);
    const pricingOptionId = typeof body.pricingOptionId === "string" ? body.pricingOptionId : null;
    if (!/^[a-f0-9]{36}$/.test(invitationCode) || !["accepted", "declined"].includes(String(response))) {
      return NextResponse.json({ error: "This personal invitation link is invalid." }, { status: 400 });
    }
    if (!Number.isInteger(guestCount) || guestCount < 0 || (response === "accepted" && guestCount < 1) || (response === "declined" && guestCount !== 0)) {
      return NextResponse.json({ error: "Please enter a valid guest count." }, { status: 400 });
    }
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) throw new Error("Database connection is not configured.");
    const sql = neon(databaseUrl);
    const rows = await sql`
      INSERT INTO rsvps (invitation_id, guest_id, guest_name, response, guest_count, pricing_option_id)
      SELECT i.id, g.id, g.full_name, ${response}, ${guestCount}, CASE WHEN i.allow_price_selection THEN p.id ELSE NULL END
      FROM invitations i
      INNER JOIN invitation_guests g ON g.invitation_id = i.id
      LEFT JOIN event_pricing_options p ON p.id = ${pricingOptionId}::uuid AND p.invitation_id = i.id AND p.is_active = true
      WHERE i.slug = ${slug} AND i.status = 'published'
        AND g.invite_code = ${invitationCode}
        AND g.archived_at IS NULL
        AND (NOT i.allow_price_selection OR ${response} = 'declined' OR p.id IS NOT NULL)
        AND (${response} = 'declined' OR (${guestCount} >= 1 AND ${guestCount} <= g.max_guests))
      ON CONFLICT (guest_id) WHERE guest_id IS NOT NULL
      DO UPDATE SET guest_name = EXCLUDED.guest_name,
        response = EXCLUDED.response, guest_count = EXCLUDED.guest_count, pricing_option_id = EXCLUDED.pricing_option_id,
        submitted_at = now(), updated_at = now()
      RETURNING id
    `;
    if (!rows.length) return NextResponse.json({ error: "This invitation is invalid, expired, or the guest allowance was exceeded." }, { status: 404 });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Public RSVP submission failed:", error);
    return NextResponse.json({ error: "We couldn't save your reply. Please try again." }, { status: 500 });
  }
}
