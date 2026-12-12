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
            <h2 className={`${h2} mt-3`}>Six distinct ways to say “we do”.</h2>
          </div>
          <p className={`${lead} max-w-sm`}>Explore six art-directed invitations, each with its own palette, typography and decorative language. Open any design to experience the guest journey.</p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((t, i) => (
            <article key={t.id} className="group min-w-0">
              <div role="button" tabIndex={0} onClick={() => setOpen(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(i); } }} aria-label={"Preview the " + t.name + " invitation"} className="block w-full cursor-pointer rounded-[2rem] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5b2160]">
                <div className="relative mx-auto w-full max-w-[300px] transition duration-500 ease-out group-hover:-translate-y-2">
                  <div aria-hidden className="absolute inset-x-8 -bottom-6 h-12 rounded-full bg-[#5b2160]/20 blur-2xl transition group-hover:bg-[#5b2160]/35" />
                  <PhoneFrame>
                    <ScaledScreen t={t} c={couples[i]} hoverScroll />
                  </PhoneFrame>
                </div>
              </div>
              <div className="mx-auto mt-7 max-w-[300px]">
                <div className="flex items-center justify-between gap-3">
                  <span className={serif + " text-2xl font-semibold leading-tight text-[#2d1431]"}>{t.name}</span>
                  <span className="shrink-0 rounded-full bg-[#f3e2e6] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5b2160]">Preview</span>
                </div>
                <p className="mt-1 text-[13px] font-medium text-[#8e7a80]">{t.occasion}</p>
                <p className="mt-3 min-h-[40px] text-[13px] leading-relaxed text-[#6e596b]">{t.tagline}</p>
                <div className="mt-3 flex items-center gap-2" aria-label={t.name + " colour palette"}>
                  {t.swatches.map((swatch, index) => (
                    <span key={t.id + "-" + index} className="h-5 w-5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: swatch }} title={"Palette colour " + (index + 1)} />
                  ))}
                  <span className="ml-1 text-[11px] leading-relaxed text-[#8e7a80]">{t.signature}</span>
                </div>
                <button type="button" onClick={() => setOpen(i)} className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-[#fffaf8] px-5 text-[13px] font-semibold text-[#5b2160] ring-1 ring-[#ecd6db] transition hover:bg-[#5b2160] hover:text-white">
                  <Eye className="h-4 w-4" /> Explore invitation
                </button>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-[#8e7a80]">Names, dates and venues shown are examples. Every invitation is personalised with your own details, photographs and celebration style.</p>
      </div>
      {open !== null && <InviteModal t={themes[open]} c={couples[open]} onClose={() => setOpen(null)} />}
    </section>
  );
}
