import { Check } from "lucide-react";
import { plans, waLink } from "@/lib/site-config";
import { btnGhost, btnPrimary, container, eyebrow, h2, lead, serif } from "@/lib/ui";

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-20 bg-[#fffaf8] py-24 sm:py-32">
      <div className={container}>
        <div className="mx-auto max-w-2xl text-center">
          <p className={eyebrow}>Pricing</p>
          <h2 className={`${h2} mt-3`}>Choose the experience that fits your day.</h2>
          <p className={`${lead} mt-5`}>One-time package pricing for your wedding. Need something different? We can create a custom package.</p>
        </div>
        <div className="mt-14 grid items-stretch gap-6 sm:grid-cols-2 2xl:grid-cols-4">
          {plans.map((p) => (
            <div key={p.name} className={`relative flex flex-col rounded-[28px] p-7 ${p.popular ? "bg-[#5b2160] text-white shadow-[0_30px_60px_-30px_rgba(91,33,96,.8)]" : "bg-[#f8f0ec] ring-1 ring-[#f1e0e4]"}`}>
              {p.popular && <span className="absolute -top-3 left-7 rounded-full bg-[#f3d9df] px-3 py-1 text-xs font-semibold text-[#5b2160]">Most popular</span>}
              <h3 className={`${serif} text-2xl font-semibold`}>{p.name}</h3>
              <p className={`mt-2 min-h-10 text-sm ${p.popular ? "text-white/70" : "text-[#8e7a80]"}`}>{p.blurb}</p>
              <p className="mt-6 flex min-h-14 items-baseline gap-2">
                <span className={`${serif} text-4xl font-semibold leading-none`}>{p.price}</span>
                {!p.custom && <span className={`text-xs ${p.popular ? "text-white/70" : "text-[#8e7a80]"}`}>one-time</span>}
              </p>
              <ul className="mt-7 flex-1 space-y-3">
                {p.features.map((f) => <li key={f} className="flex gap-3 text-sm leading-snug">
                  <Check className={`mt-0.5 h-4 w-4 shrink-0 ${p.popular ? "text-[#f3d9df]" : "text-[#5b2160]"}`} strokeWidth={2.5} />
                  <span className={p.popular ? "text-white/90" : "text-[#4a2a4e]"}>{f}</span>
                </li>)}
              </ul>
              <a href={waLink(p.custom
                ? "Hi Digital Events! I'd like to request a custom wedding package. Please help me discuss the features and pricing."
                : `Hi Digital Events! I'm interested in the ${p.name} package at ${p.price} for my wedding.`)}
                className={`mt-9 w-full text-center ${p.popular ? btnGhost + " !bg-white !ring-0" : btnPrimary}`}>
                {p.custom ? "Request custom package" : `Choose ${p.name}`}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
