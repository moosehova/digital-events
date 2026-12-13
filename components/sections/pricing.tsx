import { Check, X } from "lucide-react";
import { comparisonRows, plans, waLink } from "@/lib/site-config";
import { btnPrimary, container, eyebrow, h2, lead, serif } from "@/lib/ui";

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
            <div key={p.name} className="relative flex flex-col rounded-[28px] bg-[#f8f0ec] p-7 ring-1 ring-[#f1e0e4]">
              <h3 className={`${serif} text-2xl font-semibold`}>{p.name}</h3>
              <p className="mt-2 min-h-10 text-sm text-[#8e7a80]">{p.blurb}</p>
              <p className="mt-6 flex min-h-14 items-baseline gap-2">
                <span className={`${serif} text-4xl font-semibold leading-none`}>{p.price}</span>
                {!p.custom && <span className="text-xs text-[#8e7a80]">one-time</span>}
              </p>
              <ul className="mt-7 flex-1 space-y-3">
                {p.features.map((f) => <li key={f} className="flex gap-3 text-sm leading-snug">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5b2160]" strokeWidth={2.5} />
                  <span className="text-[#4a2a4e]">{f}</span>
                </li>)}
              </ul>
              <a href={p.custom
                ? waLink("Hi Digital Events! I'd like to request a custom wedding package. Please help me discuss the features and pricing.")
                : `/register?package=${p.name.toLowerCase()}`}
                className={`mt-9 w-full text-center ${btnPrimary}`}>
                {p.custom ? "Request custom package" : `Choose ${p.name}`}
              </a>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-[#8e7a80]">
          Upgrading later? You pay the full price of the new package, not just the difference — each package is a one-time purchase for your wedding.
        </p>
        <div className="mt-14 overflow-x-auto rounded-[28px] ring-1 ring-[#f1e0e4]">
          <table className="w-full min-w-[560px] border-collapse bg-white text-sm">
            <thead>
              <tr className="border-b border-[#f1e0e4] text-left">
                <th className="px-6 py-4 font-medium text-[#8e7a80]">What's included</th>
                <th className="px-4 py-4 text-center font-semibold text-[#4a2a4e]">Basic</th>
                <th className="px-4 py-4 text-center font-semibold text-[#4a2a4e]">Standard</th>
                <th className="px-4 py-4 text-center font-semibold text-[#4a2a4e]">Premium</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr key={row.feature} className="border-b border-[#f6eef0] last:border-0">
                  <td className="px-6 py-4 text-[#4a2a4e]">{row.feature}</td>
                  {[row.basic, row.standard, row.premium].map((included, i) => (
                    <td key={i} className="px-4 py-4 text-center">
                      {included
                        ? <Check className="mx-auto h-4 w-4 text-[#5b2160]" strokeWidth={2.5} />
                        : <X className="mx-auto h-4 w-4 text-[#d8c7cc]" strokeWidth={2.5} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
