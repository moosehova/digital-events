"use client";

import { ArrowRight, MessageCircle } from "lucide-react";
import { asset } from "@/lib/asset";
import { site, waLink } from "@/lib/site-config";
import { btnGhost, btnPrimary, serif } from "@/lib/ui";
import { PhoneFrame, ScaledScreen } from "@/components/invite/phone";
import { couples, themes } from "@/components/invite/themes";

// Shown below 768px in place of the 3D hero, which is too small to read on a phone.
export function MobileHero() {
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(600px_420px_at_50%_85%,#f5d9e0,transparent_70%)] px-5 pb-16 pt-5 md:hidden">
      <header className="flex items-center justify-between">
        <a href="/" className={`${serif} flex items-center gap-2 text-[22px] font-semibold text-[#2d1431]`}>
          <svg className="h-4 w-6 text-[#5b2160]" viewBox="0 0 31 21" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="10.5" r="8" /><circle cx="20" cy="10.5" r="8" /></svg>
          {site.brand}
        </a>
        <a href={waLink()} aria-label="Chat on WhatsApp" className="grid h-10 w-10 place-items-center rounded-full text-[#5b2160] ring-[1.5px] ring-[#5b2160]">
          <MessageCircle className="h-5 w-5" />
        </a>
      </header>

      <div className="mt-12 text-center">
        <svg className="mx-auto h-4 w-32 text-[#c98aa0]" viewBox="0 0 160 18" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M4 9h52M104 9h52" /><path d="M80 15s-8-4.5-8-9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4.5-8 9-8 9z" fill="currentColor" stroke="none" /></svg>
        <h1 className={`${serif} mt-4 text-[52px] font-medium leading-[0.95] tracking-[-0.02em] text-[#2d1431]`}>
          Wedding invites,
          <br />
          <em className="font-medium text-[#5b2160]">made unforgettable.</em>
        </h1>
        <p className="mx-auto mt-5 max-w-xs text-base leading-relaxed text-[#8e7a80]">
          Beautiful digital wedding cards with RSVPs, maps and countdowns, shared on WhatsApp in seconds.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <a href="#pricing" className={btnPrimary}>Create your card <ArrowRight className="h-4 w-4" /></a>
          <a href="#designs" className={btnGhost}>See the designs</a>
        </div>
      </div>

      <div className="relative mx-auto mt-10 max-w-[340px]">
        <div aria-hidden className="absolute inset-x-0 top-6 mx-auto aspect-square w-[90%] rounded-full bg-[radial-gradient(circle,#fffaf8,rgba(245,217,224,.7)_45%,transparent_70%)]" />
        <img src={asset("/couple.webp")} alt="A groom kissing his smiling bride on the cheek" className="relative w-full drop-shadow-[0_24px_30px_rgba(91,33,96,.25)]" />
      </div>
      <div className="relative z-10 mx-auto -mt-44 flex justify-end pr-2" style={{ maxWidth: 340 }}>
        <PhoneFrame className="w-[42%] rotate-[7deg]">
          <ScaledScreen t={themes[0]} c={couples[0]} />
        </PhoneFrame>
      </div>
    </section>
  );
}
