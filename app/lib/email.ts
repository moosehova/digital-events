import { site } from "@/lib/site-config";

const BRAND = {
  plum: "#5b2160",
  plumDark: "#3c1640",
  ink: "#2d1431",
  muted: "#8e7a80",
  blush: "#f8f0ec",
  border: "#eadfea",
};

export function emailLayout({ preheader, heading, bodyHtml, buttonLabel, buttonUrl, footnote }: {
  preheader: string;
  heading: string;
  bodyHtml: string;
  buttonLabel: string;
  buttonUrl: string;
  footnote?: string;
}): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:${BRAND.blush};font-family:Georgia,'Times New Roman',serif;color:${BRAND.ink};">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.blush};padding:40px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" style="max-width:480px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid ${BRAND.border};">
          <tr><td style="background:${BRAND.plum};padding:28px 32px;">
            <span style="color:#ffffff;font-size:13px;letter-spacing:0.14em;text-transform:uppercase;font-family:Arial,sans-serif;">Digital Events</span>
          </td></tr>
          <tr><td style="padding:36px 32px 8px;">
            <h1 style="margin:0 0 16px;font-size:22px;font-weight:600;color:${BRAND.plum};font-family:Georgia,'Times New Roman',serif;">${heading}</h1>
            <div style="font-size:15px;line-height:1.7;font-family:Arial,sans-serif;color:${BRAND.ink};">${bodyHtml}</div>
          </td></tr>
          <tr><td style="padding:8px 32px 36px;">
            <a href="${buttonUrl}" style="display:inline-block;background:${BRAND.plum};color:#ffffff;padding:13px 28px;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px;font-family:Arial,sans-serif;">${buttonLabel}</a>
            <p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:${BRAND.muted};font-family:Arial,sans-serif;word-break:break-all;">If the button doesn't work, copy and paste this link:<br /><a href="${buttonUrl}" style="color:${BRAND.muted};">${buttonUrl}</a></p>
            ${footnote ? `<p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:${BRAND.muted};font-family:Arial,sans-serif;">${footnote}</p>` : ""}
          </td></tr>
        </table>
        <p style="margin:20px 0 0;font-size:12px;color:${BRAND.muted};font-family:Arial,sans-serif;">Digital Events by ${site.company}<br />Need help? ${site.email} · ${site.phone}</p>
      </td></tr>
    </table>
  </body>
</html>`;
}

export async function sendReceiptEmail({ to, weddingName, packageTier, amountZmw, currency, method, reference, paidAt }: {
  to: string;
  weddingName: string;
  packageTier: string;
  amountZmw: string;
  currency: string;
  method: string;
  reference: string;
  paidAt: string;
}): Promise<{ ok: boolean; error?: string }> {
  const tierLabel = packageTier.charAt(0).toUpperCase() + packageTier.slice(1);
  const methodLabel = method === "mobile_money" ? "Mobile Money" : method === "card" ? "Card" : "Manual";
  const date = new Date(paidAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const rows = [
    ["Wedding", weddingName],
    ["Package", `${tierLabel} — ${currency} ${amountZmw}`],
    ["Payment method", methodLabel],
    ["Date", date],
    ["Reference", reference],
  ];
  const tableRows = rows.map(([label, value]) => `<tr><td style="padding:6px 0;color:${BRAND.muted};font-family:Arial,sans-serif;font-size:13px;">${label}</td><td style="padding:6px 0;text-align:right;color:${BRAND.ink};font-family:Arial,sans-serif;font-size:13px;font-weight:600;">${value}</td></tr>`).join("");
  return sendEmail({
    to,
    subject: `Payment confirmed: ${tierLabel} package for ${weddingName}`,
    html: emailLayout({
      preheader: `Your payment for the ${tierLabel} package has been confirmed.`,
      heading: "Payment confirmed",
      bodyHtml: `<p>Thank you — your payment has been received and your package is now active.</p><table role="presentation" width="100%" style="margin-top:16px;border-top:1px solid ${BRAND.border};border-bottom:1px solid ${BRAND.border};">${tableRows}</table>`,
      buttonLabel: "View your wedding",
      buttonUrl: `${process.env.BETTER_AUTH_URL || "https://digital-events.moosehova.workers.dev"}/couple`,
      footnote: "Keep this email for your records.",
    }),
  });
}

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) return { ok: false, error: "Email sending is not configured. Set RESEND_API_KEY and CONTACT_FROM_EMAIL." };
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  if (!response.ok) return { ok: false, error: `${response.status} ${await response.text()}` };
  return { ok: true };
}
