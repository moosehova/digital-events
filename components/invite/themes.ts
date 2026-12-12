// The six invitation designs. Each is a digital screen theme: colours, type and decoration.

export type DecorKind = "royal" | "ivory" | "emerald" | "chitenge" | "blush" | "sage";

export type Theme = {
  id: DecorKind;
  name: string;
  tagline: string;
  occasion: string;
  signature: string;
  display: string; // font-family for names and headings
  italic?: boolean;
  script?: boolean; // names set in a script face
  caps?: boolean; // headings in capitals
  bg: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  panel: string;
  line: string;
  foil?: string; // gradient for metallic names
  backdrop: string; // shape behind the couple
  shape: "arch" | "circle";
  envelope: [string, string];
  swatches: string[];
};

export type Couple = {
  a: string; b: string; date: string; city: string; ceremony: string; reception: string;
  /** Cut-out couple photo for this design, e.g. "/designs/royal.webp". Falls back to /couple.webp. */
  photo?: string;
};

const GOLD = "linear-gradient(100deg,#b8893f,#f7e3a8 38%,#c9a157 58%,#f6dfa4 80%,#b8893f)";
const CORMORANT = "'Cormorant Garamond',Georgia,serif";

export const themes: Theme[] = [
  {
    id: "royal", name: "Royal Plum", tagline: "Deep plum, gold light, timeless glamour",
    occasion: "Black-tie celebrations", signature: "Gold-foil names · velvet plum · sculpted arch",
    display: CORMORANT, italic: true,
    bg: "radial-gradient(120% 55% at 50% 0%,#7a3480 0%,#4a1a50 45%,#2a0d2e 100%)",
    text: "#f7ecdf", muted: "rgba(247,236,223,.68)", accent: "#d9b56e", onAccent: "#2a0d2e",
    panel: "rgba(255,255,255,.06)", line: "rgba(217,181,110,.42)", foil: GOLD,
    backdrop: "linear-gradient(180deg,#8f4795,#4a1a50 85%)", shape: "arch",
    envelope: ["#6d2a73", "#3a1440"], swatches: ["#5b2160", "#d9b56e", "#f7ecdf"],
  },
  {
    id: "ivory", name: "Classic Ivory", tagline: "Soft champagne, quiet and elegant",
    occasion: "Traditional & church weddings", signature: "Champagne tones · editorial serif · soft arch",
    display: "'Playfair Display',Georgia,serif", italic: true,
    bg: "radial-gradient(120% 65% at 50% 0%,#fffdf8,#f6ece0 60%,#eee0cf)",
    text: "#4a2a4e", muted: "#9a8178", accent: "#a88458", onAccent: "#fff",
    panel: "rgba(168,132,88,.07)", line: "rgba(168,132,88,.38)",
    backdrop: "linear-gradient(180deg,#f2e4d2,#e5d0b8 85%)", shape: "arch",
    envelope: ["#f4ead9", "#e3d2bb"], swatches: ["#f3e6dc", "#a88458", "#4a2a4e"],
  },
  {
    id: "emerald", name: "Emerald Night", tagline: "Art deco lines on rich emerald",
    occasion: "Evening & formal receptions", signature: "Art-deco typography · antique gold · deep emerald",
    display: "'Cinzel',Georgia,serif", caps: true,
    bg: "radial-gradient(120% 55% at 50% 0%,#1d5e50,#0d362e 50%,#061c18)",
    text: "#f4e7c8", muted: "rgba(244,231,200,.68)", accent: "#cfae6c", onAccent: "#061c18",
    panel: "rgba(207,174,108,.08)", line: "rgba(207,174,108,.42)", foil: GOLD,
    backdrop: "linear-gradient(180deg,#257461,#0d362e 85%)", shape: "arch",
    envelope: ["#145045", "#082a24"], swatches: ["#0f3b33", "#cfae6c", "#f4e7c8"],
  },
  {
    id: "chitenge", name: "Chitenge Bold", tagline: "Proudly Zambian colour and pattern",
    occasion: "Traditional & contemporary Zambian weddings", signature: "Geometric textile accents · copper · ceremonial colour",
    display: "'DM Serif Display',Georgia,serif",
    bg: "linear-gradient(180deg,#fff8ee,#fff1df)",
    text: "#1d1d1d", muted: "#6b5a4a", accent: "#e25d24", onAccent: "#fff",
    panel: "rgba(18,122,112,.07)", line: "rgba(29,29,29,.18)",
    backdrop: "radial-gradient(circle,#f6c955 0 40%,#e25d24 40% 52%,#127a70 52% 63%,transparent 63.5%)", shape: "circle",
    envelope: ["#127a70", "#0b544d"], swatches: ["#e25d24", "#127a70", "#f2b632"],
  },
  {
    id: "blush", name: "Blush Romance", tagline: "Soft pinks and drifting petals",
    occasion: "Garden & romantic weddings", signature: "Expressive script · petal details · soft blush",
    display: "'Great Vibes',cursive", script: true,
    bg: "radial-gradient(120% 65% at 50% 0%,#fff4f6,#fbdee6 55%,#f3c4d0)",
    text: "#7a2c4a", muted: "#b06a83", accent: "#c75a7e", onAccent: "#fff",
    panel: "rgba(255,255,255,.5)", line: "rgba(176,106,131,.32)",
    backdrop: "radial-gradient(circle,#fff 0%,#fde6ec 55%,transparent 70%)", shape: "circle",
    envelope: ["#f6d3dc", "#eab3c2"], swatches: ["#f4c6d2", "#c75a7e", "#fff"],
  },
  {
    id: "sage", name: "Garden Sage", tagline: "Fresh greenery for garden weddings",
    occasion: "Outdoor & intimate celebrations", signature: "Botanical detailing · natural greens · airy layout",
    display: CORMORANT, italic: true,
    bg: "radial-gradient(120% 65% at 50% 0%,#f8fbf4,#e4ecdc 60%,#d2dfc7)",
    text: "#2f4a28", muted: "#6f8a63", accent: "#5f7d52", onAccent: "#fff",
    panel: "rgba(255,255,255,.45)", line: "rgba(95,125,82,.32)",
    backdrop: "radial-gradient(circle,#fbfdf8 0%,#e9f0e1 55%,transparent 70%)", shape: "circle",
    envelope: ["#dbe6d1", "#bccfae"], swatches: ["#d5e2cc", "#5f7d52", "#fbfdf8"],
  },
];

// Sample couples, one per design. To give a design its own photo, add photo: "/designs/<name>.webp"
// and put the file in public/designs/.
export const couples: Couple[] = [
  { a: "Chanda", b: "Mwila", photo: "/designs/blush-romance.webp", date: "2027-02-14T10:00:00+02:00", city: "Lusaka", ceremony: "Grace Chapel", reception: "The Garden Pavilion" },
  { a: "Thandiwe", b: "Kunda", photo: "/designs/chitenge-bold.webp", date: "2027-03-06T11:00:00+02:00", city: "Ndola", ceremony: "St. Mary's Church", reception: "Copperbelt Gardens" },
  { a: "Natasha", b: "Bwalya", photo: "/designs/garden-sage.webp", date: "2027-03-21T10:30:00+02:00", city: "Livingstone", ceremony: "Riverside Chapel", reception: "Falls View Lodge" },
  { a: "Mutale", b: "Chilufya", photo: "/designs/classic-ivory.webp", date: "2027-04-10T10:00:00+02:00", city: "Kitwe", ceremony: "United Church", reception: "Nkana Hall" },
  { a: "Grace", b: "Daniel", photo: "/designs/emerald-night.webp", date: "2027-04-24T14:00:00+02:00", city: "Lusaka", ceremony: "Rosewood Chapel", reception: "Blossom Court" },
  { a: "Ruth", b: "Musonda", photo: "/designs/royal-plum.webp", date: "2027-05-08T10:00:00+02:00", city: "Kabwe", ceremony: "Hillside Church", reception: "Green Acres Garden" },
];
