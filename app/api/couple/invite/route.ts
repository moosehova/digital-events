import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { requireSession } from "@/app/lib/access";
import { emailLayout, sendEmail } from "@/app/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

function makeToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function POST(request: Request) {
  try {
    const access = await requireSession();
    if (!access || access.role !== "couple" || !access.coupleIds.length) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    const coupleId = access.coupleIds[0];
    const body = await request.json() as Record<string, unknown>;
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });

    const sql = database();
    const couple = await sql`SELECT display_name AS "displayName" FROM couples WHERE id = ${coupleId}::uuid LIMIT 1`;
    if (!couple.length) return NextResponse.json({ error: "Couple account not found." }, { status: 404 });

    const token = makeToken();
    await sql`
      INSERT INTO couple_invites (couple_id, email, token, invited_by)
      VALUES (${coupleId}::uuid, ${email}, ${token}, ${access.userId})
    `;

    const baseUrl = process.env.BETTER_AUTH_URL || "https://digital-events.moosehova.workers.dev";
    const registerUrl = `${baseUrl}/register?invite=${token}`;
    const result = await sendEmail({
      to: email,
      subject: `You're invited to manage ${couple[0].displayName}'s wedding on Digital Events`,
      html: emailLayout({
        preheader: `${access.email} invited you to help manage ${couple[0].displayName}'s wedding.`,
        heading: "You've been invited",
        bodyHtml: `<p>${access.email} invited you to help manage <strong>${couple[0].displayName}</strong>'s wedding on Digital Events — with full access to guests, invitations, payments and check-in.</p>`,
        buttonLabel: "Accept invitation",
        buttonUrl: registerUrl,
      }),
    });
    if (!result.ok) {
      console.error("Partner invite email send failed:", result.error);
      return NextResponse.json({ error: result.error?.startsWith("Email sending is not configured") ? "Invites are temporarily unavailable. Please try again later." : "Could not send the invite email. Please try again." }, { status: result.error?.startsWith("Email sending is not configured") ? 503 : 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Partner invite failed:", error);
    return NextResponse.json({ error: "Could not send this invite." }, { status: 500 });
  }
}
