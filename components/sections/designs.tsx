"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { container, eyebrow, h2, lead, serif } from "@/lib/ui";
import { InviteModal } from "@/components/invite/invite-modal";
import { PhoneFrame, ScaledScreen } from "@/components/invite/phone";
import { couples, themes } from "@/components/invite/themes";

export function Designs() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="designs" className="scroll-mt-20 py-24 sm:py-32">
      <div className={container}>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className={eyebrow}>The collection</p>
            <h2 className={`${h2} mt-3`}>Find the one that feels like you.</h2>
          </div>
          <p className={`${lead} max-w-sm`}>Six digital invitations, each with a countdown, venue map, RSVP and music. Tap any design to open it the way your guests will.</p>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:grid-cols-3">
          {themes.map((t, i) => (
            <figure key={t.id} className="group">
              <div role="button" tabIndex={0} onClick={() => setOpen(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(i); } }} aria-label={`Preview the ${t.name} design`} className="block w-full cursor-pointer rounded-[2rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5b2160]">
                <div className="relative mx-auto max-w-[270px] transition duration-500 ease-out group-hover:-translate-y-2">
                  <div aria-hidden className="absolute inset-x-6 -bottom-6 h-10 rounded-full bg-[#5b2160]/25 blur-2xl transition group-hover:bg-[#5b2160]/35" />
                  <PhoneFrame>
                    <ScaledScreen t={t} c={couples[i]} hoverScroll />
                  </PhoneFrame>
                </div>
              </div>
              <figcaption className="mt-5 text-center">
                <span className={`${serif} block text-xl font-semibold leading-tight text-[#2d1431] sm:text-2xl`}>{t.name}</span>
                <span className="mt-1 hidden text-sm text-[#8e7a80] sm:block">{t.tagline}</span>
                <button type="button" onClick={() => setOpen(i)} className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-[#fffaf8] px-4 text-[13px] font-semibold text-[#5b2160] ring-1 ring-[#ecd6db] transition hover:bg-[#5b2160] hover:text-white">
                  <Eye className="h-4 w-4" /> Preview design
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-[#8e7a80]">Names and venues shown are samples. Every invite is made with your own details and photos.</p>
      </div>
      {open !== null && <InviteModal t={themes[open]} c={couples[open]} onClose={() => setOpen(null)} />}
    </section>
  );
}
