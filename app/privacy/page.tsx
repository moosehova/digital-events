import { LegalLayout } from "../legal/legal-layout";
import { site } from "@/lib/site-config";

export const metadata = { title: `Privacy Policy | ${site.brand}` };

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" updated="13 December 2026">
      <p>
        This Privacy Policy explains what personal information {site.brand}, a product of {site.company}, collects, why,
        and how it is handled.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li><strong>Account details:</strong> your name, email address and password (stored as a secure hash, never in plain text).</li>
        <li><strong>Wedding details:</strong> partner names, date, venue, programme, gift details and theme you add to your invitation.</li>
        <li><strong>Guest details:</strong> names, RSVP responses and attendance that guests submit through your invitation link.</li>
        <li><strong>Payment details:</strong> when you purchase a package, Lipila processes your mobile money or card details directly — we receive only the transaction reference, amount, status and payment method, never your card number or mobile money PIN.</li>
        <li><strong>Technical data:</strong> basic request logs (IP address, timestamps) kept for security and debugging.</li>
      </ul>

      <h2>2. How we use it</h2>
      <ul>
        <li>To create and operate your account and wedding invitation.</li>
        <li>To process package payments and send payment confirmation receipts.</li>
        <li>To send account emails: email verification, partner invitations, and payment receipts.</li>
        <li>To respond to support requests sent to {site.email} or WhatsApp.</li>
      </ul>

      <h2>3. Who can see your data</h2>
      <p>
        Your wedding details are visible to you, any partner you invite to co-manage the wedding, and {site.company} staff for
        support purposes. Guest RSVP data is visible to you and your partner. Your invitation link, once published, is visible
        to anyone you share it with — only share it with people you intend to invite.
      </p>

      <h2>4. Service providers</h2>
      <ul>
        <li><strong>Lipila</strong> — processes package payments.</li>
        <li><strong>Resend</strong> — delivers transactional emails (verification, invites, receipts).</li>
        <li><strong>Neon</strong> and <strong>Cloudflare</strong> — host our database and application.</li>
      </ul>
      <p>We do not sell your personal information to third parties.</p>

      <h2>5. Data retention</h2>
      <p>
        We keep your account and wedding data for as long as your account is active, and payment records for as long as
        required for accounting and tax purposes under Zambian law. You can request deletion of your account by contacting us.
      </p>

      <h2>6. Your rights</h2>
      <p>
        You can access, correct or request deletion of your personal information at any time by signing in to your account
        or contacting {site.email}.
      </p>
    </LegalLayout>
  );
}
