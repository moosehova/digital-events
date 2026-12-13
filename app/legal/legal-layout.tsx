import Link from "next/link";
import { site } from "@/lib/site-config";
import { serif } from "@/lib/ui";

export function LegalLayout({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#f8f0ec] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <header className="border-b border-[#ecd6db] bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className={`${serif} text-xl font-semibold text-[#2d1431]`}>{site.brand}</Link>
          <nav className="flex gap-4 text-sm text-[#765179]">
            <Link href="/terms" className="hover:text-[#5b2160]">Terms</Link>
            <Link href="/privacy" className="hover:text-[#5b2160]">Privacy</Link>
            <Link href="/refunds" className="hover:text-[#5b2160]">Refunds</Link>
          </nav>
        </div>
      </header>
      <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b0687f]">{site.brand}</p>
        <h1 className={`${serif} mt-2 text-4xl font-medium text-[#2d1431]`}>{title}</h1>
        <p className="mt-2 text-sm text-[#8e7a80]">Last updated {updated}</p>
        <div className="prose-legal mt-8 space-y-6 text-[15px] leading-relaxed text-[#4a2a4e] [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[#2d1431] [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_p]:text-[#4a2a4e]">
          {children}
        </div>
        <p className="mt-12 rounded-2xl border border-[#ecd6db] bg-white px-5 py-4 text-sm text-[#8e7a80]">
          Questions about any of this? Contact {site.company} at {site.email} or WhatsApp {site.phone}.
        </p>
      </article>
    </main>
  );
}
