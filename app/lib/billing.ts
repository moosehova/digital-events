import { neon } from "@neondatabase/serverless";
import { sendReceiptEmail } from "./email";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

const TIER_RANK: Record<string, number> = { basic: 0, standard: 1, premium: 2 };

// The ONLY function that marks a subscription invoice paid and flips a wedding's
// package_tier as a result of a payment. Safe to call more than once for the same
// invoice (webhook retries, or a retry after a transient failure mid-processing):
// - Marking the invoice paid is itself idempotent (WHERE status != 'paid').
// - The tier write always re-runs (even if the invoice was already paid by an earlier,
//   partially-failed attempt), because the tier is what matters, and a prior attempt may
//   have paid the invoice but crashed before reaching this step.
// - The tier write only ever raises the tier (never downgrades); if the invoice's tier
//   doesn't rank above the wedding's current tier, this is a no-op, logged as a warning
//   since it should never legitimately happen.
export async function activateInvoice(invoiceId: string): Promise<{ invitationId: string; packageTier: string; upgraded: boolean }> {
  const sql = database();

  const paidRows = await sql`
    UPDATE subscription_invoices SET status = 'paid', paid_at = COALESCE(paid_at, now()), updated_at = now()
    WHERE id = ${invoiceId}::uuid AND status != 'paid'
    RETURNING invitation_id::text AS "invitationId", package_tier AS "packageTier",
      amount_zmw::text AS "amountZmw", currency, method, provider_reference_id AS "providerReferenceId", paid_at AS "paidAt"
  `;

  let invitationId: string;
  let packageTier: string;
  const justPaid = paidRows.length > 0;
  if (justPaid) {
    invitationId = paidRows[0].invitationId as string;
    packageTier = paidRows[0].packageTier as string;
  } else {
    const existing = await sql`
      SELECT invitation_id::text AS "invitationId", package_tier AS "packageTier"
      FROM subscription_invoices WHERE id = ${invoiceId}::uuid
    `;
    if (!existing.length) throw new Error(`activateInvoice: invoice ${invoiceId} not found`);
    invitationId = existing[0].invitationId as string;
    packageTier = existing[0].packageTier as string;
  }

  const tierRows = await sql`
    UPDATE invitations SET package_tier = ${packageTier}, updated_at = now()
    WHERE id = ${invitationId}::uuid
      AND CASE package_tier WHEN 'basic' THEN 0 WHEN 'standard' THEN 1 WHEN 'premium' THEN 2 ELSE -1 END
        < ${TIER_RANK[packageTier] ?? -1}
    RETURNING package_tier AS "packageTier"
  `;
  const upgraded = tierRows.length > 0;
  if (!upgraded) {
    console.warn(`activateInvoice: invoice ${invoiceId} paid for tier "${packageTier}" but invitation ${invitationId} is already at or above that tier — tier left unchanged.`);
  }

  // Send the receipt exactly once, the moment the invoice is first marked paid — never on a retry/no-op.
  if (justPaid) {
    const invoice = paidRows[0] as { amountZmw: string; currency: string; method: string; providerReferenceId: string; paidAt: string };
    const details = await sql`
      SELECT c.email AS "coupleEmail", i.partner_one AS "partnerOne", i.partner_two AS "partnerTwo", i.title
      FROM invitations i JOIN couples c ON c.id = i.couple_id
      WHERE i.id = ${invitationId}::uuid
    `;
    if (details.length) {
      const d = details[0] as { coupleEmail: string; partnerOne: string; partnerTwo: string; title: string | null };
      const weddingName = d.title || `${d.partnerOne} & ${d.partnerTwo}`;
      const result = await sendReceiptEmail({
        to: d.coupleEmail,
        weddingName,
        packageTier,
        amountZmw: invoice.amountZmw,
        currency: invoice.currency,
        method: invoice.method,
        reference: invoice.providerReferenceId,
        paidAt: invoice.paidAt,
      });
      if (!result.ok) console.error(`activateInvoice: receipt email failed for invoice ${invoiceId}:`, result.error);
    }
  }

  return { invitationId, packageTier, upgraded };
}
