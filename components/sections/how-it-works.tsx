import { CheckCircle2, MessageCircle, Palette, Send } from "lucide-react";
import { container, eyebrow, h2, lead, serif } from "@/lib/ui";

const steps = [
  { icon: Palette, title: "Pick a design", text: "Browse the collection and choose the style that feels like your wedding." },
  { icon: MessageCircle, title: "Send us your details", text: "Names, date, venue and photos, straight on WhatsApp. We'll help with wording." },
  { icon: CheckCircle2, title: "Check your preview", text: "We send you a preview link. Ask for changes until it's just right." },
  { icon: Send, title: "Share with guests", text: "Post one link to your family groups and watch the RSVPs come in." },
];

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 bg-[#fffaf8] py-24 sm:py-32">
      <div className={container}>
        <div className="mx-auto max-w-2xl text-center">
          <p className={eyebrow}>How it works</p>
          <h2 className={`${h2} mt-3`}>From “yes” to sent, in four steps.</h2>
          <p className={`${lead} mt-5`}>No printing, no delivering cards door to door. You talk to us, we do the rest.</p>
        </div>
        <ol className="relative mt-20 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          <div aria-hidden className="absolute left-[12%] right-[12%] top-0 hidden border-t border-dashed border-[#e3c4cc] lg:block" />
          {steps.map(({ icon: Icon, title, text }) => (
            <li key={title} className="relative rounded-3xl bg-[#f8f0ec] p-7 text-center ring-1 ring-[#f1e0e4]">
              <span className="relative mx-auto grid h-14 w-14 -mt-14 place-items-center rounded-full bg-[#5b2160] text-white ring-8 ring-[#fffaf8]">
                <Icon className="h-6 w-6" strokeWidth={1.8} />
              </span>
              <h3 className={`${serif} mt-5 text-[26px] font-semibold leading-tight`}>{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#8e7a80]">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
