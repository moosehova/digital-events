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

// TODO: sample prices, set your own before launch
export const plans = [
  {
    name: "Essential",
    price: "K350",
    blurb: "A beautiful invite with everything guests need.",
    features: [
      "Invite page with your names, date and venue",
      "Choose any design from our collection",
      "Venue map and live countdown",
      "RSVP form for guests",
      "One link to share on WhatsApp",
      "2 rounds of edits",
    ],
  },
  {
    name: "Premium",
    price: "K750",
    popular: true,
    blurb: "The full experience, most couples choose this.",
    features: [
      "Everything in Essential",
      "Photo gallery of the two of you",
      "RSVP list you can check anytime",
      "Programme for the day",
      "Gift and mobile money details",
      "Your own colours",
    ],
  },
  {
    name: "Signature",
    price: "K1,500",
    blurb: "Fully custom, made just for your wedding.",
    features: [
      "Everything in Premium",
      "A design made from scratch",
      "Personal link for each guest, with their name",
      "Background music",
      "QR code for printed cards",
      "Priority delivery",
    ],
  },
];

export const faqs = [
  {
    q: "Do my guests need to download an app?",
    a: "No. Your card is a link. Guests tap it on WhatsApp, SMS or email and it opens on any phone, no app or sign-up needed.",
  },
  {
    q: "How do guests RSVP?",
    a: "Right on the card. They tap Attending, Maybe or Can't, add their name and how many people are coming, and it reaches you straight away.",
  },
  {
    q: "Can I change details after I've sent it?",
    a: "Yes. If the venue or time changes, we update your card and everyone who opens the same link sees the new details. No need to resend.",
  },
  {
    q: "How long does it take?",
    a: "Once we have your details and photos, we send you a preview to check. You approve it, and your link is ready to share.",
  },
  {
    q: "How do I pay?",
    a: "Airtel Money, MTN MoMo or bank transfer. Message us on WhatsApp and we'll send the details.",
  },
  {
    q: "What do you need from me?",
    a: "Your names, date, time, venue, and any photos and wording you'd like. Not sure about wording? We'll help you write it.",
  },
];

export const comingSoon = ["Kitchen parties", "Birthdays", "Baby showers", "Graduations", "Anniversaries", "Corporate events"];
