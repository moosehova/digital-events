import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clean(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] || char);
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;
    // Quiet honeypot for basic bot filtering.
    if (clean(body.website, 200)) return NextResponse.json({ ok: true });

    const name = clean(body.name, 120);
    const email = clean(body.email, 254).toLowerCase();
    const phone = clean(body.phone, 40);
    const packageName = clean(body.packageName, 80);
    const eventDate = clean(body.eventDate, 40);
    const message = clean(body.message, 2000);

    if (!name || !email || !packageName || !message ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please complete your name, valid email, package and message." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.CONTACT_TO_EMAIL || "digitalevents@pwhost.cc";
    const from = process.env.CONTACT_FROM_EMAIL;
    if (!apiKey || !from) {
      console.error("Contact form email is not configured. Set RESEND_API_KEY and CONTACT_FROM_EMAIL.");
      return NextResponse.json({ error: "The enquiry form is temporarily unavailable. Please try again later." }, { status: 503 });
    }

    const rows = [
      ["Name", name], ["Email", email], ["Phone", phone || "Not provided"],
      ["Package", packageName], ["Wedding date", eventDate || "Not provided"],
      ["Message", message],
    ];
    const html = rows.map(([label, value]) =>
      `<tr><th align="left" style="padding:10px 14px;border-bottom:1px solid #eee;color:#6b596d;vertical-align:top">${escapeHtml(label)}</th><td style="padding:10px 14px;border-bottom:1px solid #eee;color:#2d1431;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`
    ).join("");

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `New Digital Events enquiry: ${packageName}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#2d1431"><h2 style="color:#5b2160">New package enquiry</h2><p>A new enquiry was submitted through the Digital Events website.</p><table style="width:100%;border-collapse:collapse">${html}</table></div>`,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Resend email failed:", response.status, detail.slice(0, 1000));
      return NextResponse.json({ error: "We couldn't send your request just now. Please try again shortly." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact form submission failed:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
