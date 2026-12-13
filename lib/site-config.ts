// Everything you'll want to edit lives here: contact details, prices, FAQs.

export const site = {
  brand: "Digital Events",
  domain: "digitalevents.pwhost.cc",
  whatsapp: "260776939468", // international format, digits only
  phone: "+260 776 939 468",
  email: "digitalevents@pwhost.cc",
  company: "Purple Worth Studios",
};

export const waLink = (message = "Hi Digital Events! I'd like a digital wedding card.") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

// Feature bullets must match what's actually unlocked per tier (see hasPackageTier() in
// app/lib/access.ts) -- every paid tier shares the same core invitation/guest/RSVP feature
// set, and QR check-in is the one thing Premium alone unlocks. Standard is not yet a real
// functional step up from Basic -- don't invent a benefit (support tier, extra design help,
// etc.) that isn't actually delivered anywhere in the product. Keep its description honest
// about that until it has a genuine differentiator; see the comment on `comparisonRows`.
export const plans = [
  { name: "Basic", price: "K400", blurb: "A beautiful digital invitation with all the essentials.", features: [
    "Personalised digital wedding invitation", "Choose from our invitation themes",
    "Wedding date, time and venue details", "Venue map and directions",
    "Personal invitation link for each guest", "Guest RSVP collection and management",
  ]},
  { name: "Standard", price: "K600", blurb: "The same complete invitation as Basic — for couples who'd like to contribute a little more.", features: [
    "Everything in Basic", "No additional features at this time",
  ]},
  { name: "Premium", price: "K950", blurb: "Everything in Basic, plus check-in on the day.", features: [
    "Everything in Basic", "QR-code guest check-in at your event", "Live guest attendance tracking",
  ]},
  { name: "Custom Package", price: "Let's talk", custom: true, blurb: "A package shaped around your wedding.", features: [
    "Tell us what you have in mind", "Choose the features you need",
    "Personalised package and quotation", "Options for unique wedding requirements",
  ]},
];

// One row per feature, mapped against the three real tiers, for the pricing comparison
// table. Keep this in sync with `plans` above and with hasPackageTier()'s actual gates.
// Standard and Basic are deliberately identical here -- there is no real differentiator
// yet, and the table must describe actual entitlements, not an aspirational one.
export const comparisonRows: { feature: string; basic: boolean; standard: boolean; premium: boolean }[] = [
  { feature: "Personalised digital invitation, all six themes", basic: true, standard: true, premium: true },
  { feature: "Venue map, countdown and wedding details", basic: true, standard: true, premium: true },
  { feature: "Personal invitation link for every guest", basic: true, standard: true, premium: true },
  { feature: "Guest list and RSVP management", basic: true, standard: true, premium: true },
  { feature: "QR-code check-in on the day", basic: false, standard: false, premium: true },
];

// Authoritative, numeric prices for billing — never trust a client-supplied amount.
// Keep these in sync with the `price` display strings in `plans` above.
export const packagePrices: Record<"basic" | "standard" | "premium", number> = {
  basic: 400,
  standard: 600,
  premium: 950,
};

export const faqs = [
  { q: "Do my guests need to download an app?", a: "No. Your card is a link. Guests tap it on WhatsApp, SMS or email and it opens on any phone, no app or sign-up needed." },
  { q: "How do guests RSVP?", a: "Right on the card. They tap Attending, Maybe or Can't, add their name and how many people are coming, and it reaches you straight away." },
  { q: "Can I change details after I've sent it?", a: "Yes. If the venue or time changes, we update your card and everyone who opens the same link sees the new details. No need to resend." },
  { q: "How long does it take?", a: "Once we have your details and photos, we send you a preview to check. You approve it, and your link is ready to share." },
  { q: "How do I pay?", a: "You can pay securely through our available payment options. Contact us if you need help." },
  { q: "What do you need from me?", a: "Your names, date, time, venue, and any photos and wording you'd like. Not sure about wording? We'll help you write it." },
];

export const comingSoon = ["Kitchen parties", "Birthdays", "Baby showers", "Graduations", "Anniversaries", "Corporate events"];
