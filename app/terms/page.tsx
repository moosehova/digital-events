import { LegalLayout } from "../legal/legal-layout";
import { site } from "@/lib/site-config";

export const metadata = { title: `Terms of Service | ${site.brand}` };

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" updated="13 December 2026">
      <p>
        These Terms of Service (&quot;Terms&quot;) govern your use of {site.brand} ({site.domain}), a product of {site.company}
        (&quot;we&quot;, &quot;us&quot;). By creating an account or using {site.brand} you agree to these Terms.
      </p>

      <h2>1. What {site.brand} is</h2>
      <p>
        {site.brand} lets a couple create a digital wedding invitation and manage their guest list, RSVPs, programme,
        gift information and venue check-in through a shareable link, organised into Basic, Standard and Premium packages.
      </p>

      <h2>2. Accounts</h2>
      <ul>
        <li>You must provide accurate information when registering and verify your email address.</li>
        <li>You are responsible for keeping your password confidential and for all activity on your account.</li>
        <li>A couple may invite one additional person (a partner) to co-manage their wedding; both accounts share full access to that wedding's data.</li>
      </ul>

      <h2>3. Packages and payment</h2>
      <p>
        Each wedding is billed once per package tier, not on a recurring subscription. Moving to a higher tier (Basic → Standard
        → Premium) requires a one-time payment for the price in effect at checkout. Payments are processed by Lipila, a licensed
        Zambian payment service provider, via mobile money or card. We do not store your card number or mobile money PIN.
      </p>

      <h2>4. Guest payments are separate</h2>
      <p>
        Some weddings may collect gifts or contributions from guests through their invitation. Any money collected this way
        belongs to the couple, is tracked separately from package payments, and is not part of the {site.brand} subscription
        relationship described in these Terms.
      </p>

      <h2>5. Acceptable use</h2>
      <ul>
        <li>Use {site.brand} only for genuine wedding invitations and related guest communication.</li>
        <li>Do not upload unlawful, abusive, or infringing content, or use the service to harass guests.</li>
        <li>Do not attempt to access another couple&apos;s wedding data or circumvent package restrictions.</li>
      </ul>

      <h2>6. Changes and availability</h2>
      <p>
        We may update features, pricing for new purchases, or these Terms from time to time. Material changes will be reflected
        here with an updated date. We aim to keep the service available but do not guarantee uninterrupted access.
      </p>

      <h2>7. Liability</h2>
      <p>
        {site.brand} is provided on an &quot;as is&quot; basis. To the extent permitted by Zambian law, {site.company} is not liable
        for indirect or consequential loss arising from use of the service, including guest non-attendance, missed RSVPs, or
        payment delays caused by a third-party provider such as Lipila or a mobile network operator.
      </p>

      <h2>8. Governing law</h2>
      <p>These Terms are governed by the laws of the Republic of Zambia.</p>
    </LegalLayout>
  );
}
