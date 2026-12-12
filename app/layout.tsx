import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "Digital Events | Digital wedding invitations in Zambia";
const description =
  "Beautiful digital wedding invitations with RSVPs, maps, countdowns and music, shared on WhatsApp in seconds. Weddings first, more events soon.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "Digital Events" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#5b2160", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
