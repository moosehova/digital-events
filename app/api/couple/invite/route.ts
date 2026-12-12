import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { requireSession } from "@/app/lib/access";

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

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.CONTACT_FROM_EMAIL;
    const baseUrl = process.env.BETTER_AUTH_URL || "https://digital-events.moosehova.workers.dev";
    const registerUrl = `${baseUrl}/register?invite=${token}`;
    if (!apiKey || !from) {
      console.error("Partner invite email is not configured. Set RESEND_API_KEY and CONTACT_FROM_EMAIL.");
      return NextResponse.json({ error: "Invites are temporarily unavailable. Please try again later." }, { status: 503 });
    }
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [email],
        subject: `You're invited to manage ${couple[0].displayName}'s wedding on Digital Events`,
        html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#2d1431"><h2 style="color:#5b2160">You've been invited</h2><p>${access.email} invited you to help manage <strong>${couple[0].displayName}</strong>'s wedding on Digital Events — with full access to guests, invitations, payments and check-in.</p><p style="margin:28px 0"><a href="${registerUrl}" style="background:#512653;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:600">Accept invitation</a></p></div>`,
      }),
    });
    if (!response.ok) {
      console.error("Partner invite email send failed:", response.status, await response.text());
      return NextResponse.json({ error: "Could not send the invite email. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Partner invite failed:", error);
    return NextResponse.json({ error: "Could not send this invite." }, { status: 500 });
  }
}
