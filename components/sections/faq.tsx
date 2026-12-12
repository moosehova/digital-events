import { Plus } from "lucide-react";
import { faqs } from "@/lib/site-config";
import { container, eyebrow, h2, serif } from "@/lib/ui";

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 py-24 sm:py-32">
      <div className={`${container} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
        <div>
          <p className={eyebrow}>Questions</p>
          <h2 className={`${h2} mt-3`}>Good to know.</h2>
        </div>
        <div className="divide-y divide-[#ecd6db] border-y border-[#ecd6db]">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6">
                <span className={`${serif} text-2xl font-semibold leading-snug text-[#2d1431]`}>{f.q}</span>
                <Plus className="h-5 w-5 shrink-0 text-[#5b2160] transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#8e7a80]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
