"use client";

import { useState } from "react";
import { ArrowRight, Menu, MessageCircle, X } from "lucide-react";
import { asset } from "@/lib/asset";
import { site, waLink } from "@/lib/site-config";
import { btnGhost, btnPrimary, serif } from "@/lib/ui";
import { PhoneFrame, ScaledScreen } from "@/components/invite/phone";
import { couples, themes } from "@/components/invite/themes";
import { OrbitRingMobile } from "@/components/ui/orbit-ring-mobile";

// Shown below 768px in place of the desktop hero: same orbiting-ring visual,
// resized and simplified so text and tap targets stay readable on a phone.
export function MobileHero() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return (
    <section className="relative bg-[radial-gradient(600px_420px_at_50%_85%,#f5d9e0,transparent_70%)] px-5 pb-0 pt-5 md:hidden">
      <header className="flex items-center justify-between">
        <a href="/" className={`${serif} flex items-center gap-2 text-[22px] font-semibold text-[#2d1431]`}>
          <svg className="h-4 w-6 text-[#5b2160]" viewBox="0 0 31 21" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="10.5" r="8" /><circle cx="20" cy="10.5" r="8" /></svg>
          {site.brand}
        </a>
        <div className="flex items-center gap-2">
          <a href={waLink()} aria-label="Chat on WhatsApp" className="grid h-10 w-10 place-items-center rounded-full text-[#5b2160] ring-[1.5px] ring-[#5b2160]">
            <MessageCircle className="h-5 w-5" />
          </a>
          <button type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-site-menu" onClick={() => setMenuOpen((open) => !open)} className="grid h-10 w-10 place-items-center rounded-full bg-[#5b2160] text-white shadow-sm transition hover:bg-[#431747] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b2160]">
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>
      {menuOpen && (
        <nav id="mobile-site-menu" aria-label="Main navigation" className="absolute left-5 right-5 top-[76px] z-50 rounded-2xl border border-[#ecd6db] bg-[#fffaf8]/95 p-3 shadow-[0_18px_45px_-20px_rgba(45,20,49,.35)] backdrop-blur-xl">
          {[[ "Wedding cards", "#cards" ], [ "How it works", "#how" ], [ "Designs", "#designs" ], [ "Pricing", "#pricing" ], [ "Contact", "#contact" ]].map(([label, href]) => (
            <a key={href} href={href} onClick={closeMenu} className="flex min-h-12 items-center rounded-xl px-4 text-sm font-semibold text-[#4a2a4e] transition hover:bg-[#f3e2e6]">{label}</a>
          ))}
          <div className="mt-2 flex flex-col gap-2 border-t border-[#ecd6db] pt-2">
            <a href="/login" onClick={closeMenu} className="flex min-h-12 items-center rounded-xl px-4 text-sm font-semibold text-[#4a2a4e] transition hover:bg-[#f3e2e6]">Sign in</a>
            <a href="/register" onClick={closeMenu} className="flex min-h-12 items-center justify-center rounded-xl bg-[#5b2160] px-4 text-sm font-semibold text-white transition hover:bg-[#431747]">Create your wedding</a>
          </div>
        </nav>
      )}

      <div className="mt-12 text-center">
        <svg className="mx-auto h-4 w-32 text-[#c98aa0]" viewBox="0 0 160 18" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M4 9h52M104 9h52" /><path d="M80 15s-8-4.5-8-9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4.5-8 9-8 9z" fill="currentColor" stroke="none" /></svg>
        <h1 className={`${serif} mt-4 text-[52px] font-medium leading-[0.95] tracking-[-0.02em] text-[#2d1431]`}>
          An invitation,
          <br />
          <em className="font-medium text-[#5b2160]">beautifully yours.</em>
        </h1>
        <p className="mx-auto mt-5 max-w-xs text-base leading-relaxed text-[#8e7a80]">
          Create your digital wedding invitation, share it with guests, and manage RSVPs — all in one place, shared on WhatsApp in seconds.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <a href="/register" className={btnPrimary}>Create your card <ArrowRight className="h-4 w-4" /></a>
          <a href="#designs" className={btnGhost}>See the designs</a>
        </div>
      </div>

      <div className="relative mx-auto mt-10 max-w-[340px]">
        <OrbitRingMobile
          heroImage={asset("/couple.webp")}
          heroImageAlt="A groom kissing his smiling bride on the cheek"
          phone={
            <PhoneFrame>
              <ScaledScreen t={themes[0]} c={couples[0]} />
            </PhoneFrame>
          }
        />
      </div>
    </section>
  );
}
