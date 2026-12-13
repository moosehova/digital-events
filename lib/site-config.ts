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

export const plans = [
  { name: "Basic", price: "K400", blurb: "A beautiful digital invitation with all the essentials.", features: [
    "Personalised digital wedding invitation", "Choose from our invitation themes",
    "Wedding date, time and venue details", "Venue map and directions",
    "Guest RSVP collection", "Shareable invitation link",
  ]},
  { name: "Standard", price: "K600", popular: true, blurb: "More ways to make your invitation personal.", features: [
    "Everything in Basic", "Personal invitation links for each guest",
    "Guest list and RSVP management", "Wedding programme",
    "Gift information section", "Music integration",
  ]},
  { name: "Premium", price: "K950", blurb: "The complete digital wedding experience.", features: [
    "Everything in Standard", "Premium invitation presentation",
    "QR-code guest check-in", "Guest attendance tracking", "Priority assistance",
  ]},
  { name: "Custom Package", price: "Let's talk", custom: true, blurb: "A package shaped around your wedding.", features: [
    "Tell us what you have in mind", "Choose the features you need",
    "Personalised package and quotation", "Options for unique wedding requirements",
  ]},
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
