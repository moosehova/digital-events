import { site } from "@/lib/site-config";
import { container, serif } from "@/lib/ui";

const links = [
  ["Wedding cards", "#cards"],
  ["How it works", "#how"],
  ["Designs", "#designs"],
  ["Pricing", "#pricing"],
  ["FAQ", "#faq"],
  ["Contact", "#contact"],
];

export function Footer() {
  return (
    <footer className="border-t border-[#ecd6db] py-10">
      <div className={`${container} flex flex-col items-center justify-between gap-6 md:flex-row`}>
        <a href="/" className={`${serif} flex items-center gap-2.5 text-2xl font-semibold text-[#2d1431]`}>
          <svg className="h-5 w-7 text-[#5b2160]" viewBox="0 0 31 21" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="10.5" r="8" /><circle cx="20" cy="10.5" r="8" /></svg>
          {site.brand}
        </a>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-[#4a2a4e]">
          {links.map(([l, h]) => (
            <a key={h} href={h} className="hover:text-[#5b2160]">{l}</a>
          ))}
        </nav>
        <p className="text-center text-sm text-[#8e7a80] md:text-right">{site.email} · {site.phone}<br />© {new Date().getFullYear()} · A {site.company} product</p>
      </div>
      <div className={`${container} mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-[#ecd6db] pt-5 text-xs text-[#8e7a80] md:justify-start`}>
        <a href="/terms" className="hover:text-[#5b2160]">Terms of Service</a>
        <a href="/privacy" className="hover:text-[#5b2160]">Privacy Policy</a>
        <a href="/refunds" className="hover:text-[#5b2160]">Cancellation &amp; Refunds</a>
      </div>
    </footer>
  );
}
