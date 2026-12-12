import { Mail, MessageCircle } from "lucide-react";
import { comingSoon, site, waLink } from "@/lib/site-config";
import { container, serif } from "@/lib/ui";

export function ContactCta() {
  return (
    <section id="contact" className="scroll-mt-20 pb-24">
      <div className={container}>
        <div className="relative overflow-hidden rounded-[36px] bg-[#5b2160] px-6 py-16 text-center text-white sm:px-12 sm:py-24">
          <svg aria-hidden className="absolute -left-16 -top-16 h-64 w-64 text-white/[0.06]" viewBox="0 0 31 21" fill="none" stroke="currentColor" strokeWidth=".8"><circle cx="11" cy="10.5" r="8" /><circle cx="20" cy="10.5" r="8" /></svg>
          <svg aria-hidden className="absolute -bottom-20 -right-10 h-72 w-72 text-white/[0.06]" viewBox="0 0 31 21" fill="none" stroke="currentColor" strokeWidth=".8"><circle cx="11" cy="10.5" r="8" /><circle cx="20" cy="10.5" r="8" /></svg>
          <p className={`${serif} text-xl italic text-[#f3d9df]`}>Ready when you are</p>
          <h2 className={`${serif} mx-auto mt-3 max-w-2xl text-5xl font-medium leading-[1] tracking-[-0.02em] sm:text-7xl`}>
            Let&apos;s make your <em className="font-medium">invite.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-white/75">Send us a message with your date and we&apos;ll get you started today.</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href={waLink()} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[#5b2160] transition hover:bg-[#f3d9df]">
              <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
            </a>
            <a href={`mailto:${site.email}`} className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold text-white ring-1 ring-white/30 transition hover:ring-white/60">
              <Mail className="h-5 w-5" /> {site.email}
            </a>
          </div>
          <p className="mt-6 text-sm text-white/70">
            Or call us on <a href={`tel:+${site.whatsapp}`} className="font-semibold text-white underline-offset-4 hover:underline">{site.phone}</a>
          </p>
        </div>
        <div className="mt-12 text-center">
          <p className="text-sm text-[#8e7a80]">Weddings first. Coming soon:</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {comingSoon.map((c) => (
              <span key={c} className="rounded-full bg-[#fffaf8] px-4 py-2 text-sm font-medium text-[#5b2160] ring-1 ring-[#ecd6db]">{c}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
