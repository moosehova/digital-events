import { LegalLayout } from "../legal/legal-layout";
import { site } from "@/lib/site-config";

export const metadata = { title: `Cancellation & Refund Policy | ${site.brand}` };

export default function RefundsPage() {
  return (
    <LegalLayout title="Cancellation & Refund Policy" updated="13 December 2026">
      <p>
        {site.brand} packages (Basic, Standard, Premium) are one-time purchases per wedding, not a recurring subscription —
        there is nothing to &quot;cancel&quot; on a schedule. This policy explains when a refund is available.
      </p>

      <h2>1. Before you pay</h2>
      <p>
        No payment is taken until you confirm a package purchase and complete the mobile money or card prompt. You can close
        the checkout at any point beforehand without being charged.
      </p>

      <h2>2. Failed or incomplete payments</h2>
      <p>
        If a payment fails, is declined, or you cancel the mobile money prompt, you are not charged and your package tier
        does not change. You can simply try again.
      </p>

      <h2>3. Successful payments</h2>
      <p>
        Once a payment is confirmed and your package is activated, the purchase is final. Because the package unlocks
        features immediately (such as additional invitation capability or QR check-in) rather than a physical good, we do
        not offer refunds for a change of mind once the package is active.
      </p>

      <h2>4. When a refund may be issued</h2>
      <ul>
        <li>You were charged twice for the same package upgrade due to a technical error.</li>
        <li>A payment was confirmed by Lipila but the package was not activated, and we cannot resolve the activation within a reasonable time.</li>
        <li>You were charged an incorrect amount due to a pricing error on our part.</li>
      </ul>
      <p>
        To request a refund, contact {site.email} or WhatsApp {site.phone} with your wedding name and the payment reference
        from your receipt email. We will review and respond within 3 business days. Approved refunds are recorded against
        the original invoice and do not remove any package access you have already been given, unless we separately agree
        with you to adjust your package.
      </p>

      <h2>5. Guest contributions</h2>
      <p>
        Money guests send to a couple through their invitation (gifts/contributions) is unrelated to {site.brand} package
        payments and is not covered by this policy — any dispute about guest contributions is between the couple and their
        guest, and between the couple and Lipila as the processor of that specific transaction.
      </p>
    </LegalLayout>
  );
}
