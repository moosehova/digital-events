import { redirect } from "next/navigation";
import Link from "next/link";
import { requireSession } from "@/app/lib/access";
import { BillingManager } from "./billing-manager";

export const dynamic = "force-dynamic";

export default async function AdminBillingPage() {
  const access = await requireSession();
  if (!access) redirect("/login");
  if (access.role !== "admin") redirect("/login?error=unauthorised");

  return (
    <main className="min-h-screen bg-[#f7f4f7] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <header className="border-b border-[#eee7ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div><p className="text-sm font-bold tracking-wide">DIGITAL EVENTS</p><p className="text-xs text-[#988898]">Billing</p></div>
          <Link href="/admin" className="rounded-xl border border-[#eadfea] px-4 py-2 text-sm font-semibold text-[#765179] hover:bg-[#faf6fa]">← Control centre</Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#956d97]">WORKSPACE · BILLING</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Subscription invoices</h1>
          <p className="mt-2 text-sm text-[#887a88]">Every couple&apos;s package payment, across every wedding. Separate from wedding guest collections.</p>
        </div>
        <BillingManager />
      </div>
    </main>
  );
}
