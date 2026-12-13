"use client";

import { useCallback, useEffect, useState } from "react";

type Invoice = {
  id: string;
  packageTier: string;
  amountZmw: string;
  currency: string;
  method: string;
  status: string;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
};

const tiers = [
  { id: "basic", label: "Basic", price: "K400" },
  { id: "standard", label: "Standard", price: "K600" },
  { id: "premium", label: "Premium", price: "K950" },
];
const tierRank: Record<string, number> = { none: 0, basic: 1, standard: 2, premium: 3 };

export function EventBilling({ invitationId, packageTier, preselectedPackage }: { invitationId: string; packageTier: string; preselectedPackage?: string | null }) {
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [method, setMethod] = useState<"mobile_money" | "card">("mobile_money");
  const [phone, setPhone] = useState("");
  // Pre-highlights the tier a visitor picked on the pricing page — a UI convenience only.
  // It never starts a payment or activates anything by itself; the couple still has to
  // choose a method, enter a phone number (if applicable) and click "Pay now".
  const [selectedTier, setSelectedTier] = useState(preselectedPackage || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/couple/billing/invoices?invitationId=${invitationId}`, { cache: "no-store" });
      const data = await response.json();
      if (response.ok) setInvoices(data.invoices);
    } catch { /* non-fatal; billing panel can just show nothing yet */ }
  }, [invitationId]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    const active = invoices?.find((i) => i.status === "pending" || i.status === "processing");
    if (!active) return;
    const interval = setInterval(() => void load(), 5000);
    return () => clearInterval(interval);
  }, [invoices, load]);

  async function checkout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setNotice(""); setSubmitting(true);
    try {
      const response = await fetch("/api/couple/billing/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationId, packageTier: selectedTier, method, phone }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start the payment.");
      if (data.redirectUrl) { window.location.href = data.redirectUrl; return; }
      setNotice(data.message || "Payment started.");
      setSelectedTier("");
      void load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not start the payment."); }
    finally { setSubmitting(false); }
  }

  const upgradable = tiers.filter((t) => tierRank[t.id] > (tierRank[packageTier] ?? 0));

  return (
    <div className="rounded-2xl border border-[#eee7ee] bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Package &amp; billing</h2>
        <span className="rounded-full bg-[#faf6fa] px-3 py-1 text-xs font-bold capitalize text-[#765179]">{packageTier === "none" ? "No package yet" : packageTier}</span>
      </div>
      {packageTier === "none" && (
        <p className="mt-2 text-sm text-[#887a88]">Choose a package below to unlock your invitation link and start inviting guests.</p>
      )}

      {upgradable.length > 0 && (
        <form onSubmit={checkout} className="mt-4 space-y-3 rounded-xl border border-[#eadfea] bg-[#faf6fa] p-4">
          <p className="text-sm font-semibold text-[#39203c]">Upgrade your package</p>
          <p className="text-xs leading-5 text-[#a08fa1]">
            When upgrading, you&apos;ll pay the full price of the new package — your previous payment isn&apos;t deducted. For example, Basic → Premium is a new K950 payment, not a K550 top-up.
          </p>
          <div className="flex flex-wrap gap-2">
            {upgradable.map((t) => (
              <button key={t.id} type="button" onClick={() => setSelectedTier(t.id)} className={`rounded-xl border px-4 py-2 text-sm font-semibold ${selectedTier === t.id ? "border-[#512653] bg-[#512653] text-white" : "border-[#e8dfe8] bg-white text-[#39203c] hover:bg-[#f8f1f8]"}`}>{t.label} — {t.price}</button>
            ))}
          </div>
          {selectedTier && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setMethod("mobile_money")} className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${method === "mobile_money" ? "border-[#512653] bg-[#512653] text-white" : "border-[#e8dfe8] bg-white text-[#39203c]"}`}>Mobile Money</button>
                <button type="button" onClick={() => setMethod("card")} className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${method === "card" ? "border-[#512653] bg-[#512653] text-white" : "border-[#e8dfe8] bg-white text-[#39203c]"}`}>Card</button>
              </div>
              {method === "mobile_money" && (
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="260971234567" className="h-11 w-full max-w-xs rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" />
              )}
              <button disabled={submitting} className="h-11 rounded-xl bg-[#512653] px-5 text-sm font-semibold text-white hover:bg-[#67376a] disabled:opacity-60">{submitting ? "Starting…" : "Pay now"}</button>
              <p className="text-xs text-[#a08fa1]">
                This is a one-time, non-recurring payment. By continuing you agree to our{" "}
                <a href="/terms" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#765179]">Terms</a>{" "}
                and{" "}
                <a href="/refunds" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#765179]">Refund Policy</a>.
              </p>
            </div>
          )}
        </form>
      )}

      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      {notice && <p className="mt-3 text-sm text-emerald-700">{notice}</p>}

      {invoices && invoices.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#a08fa1]">Payment history</p>
          <div className="space-y-2">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#f0eaf0] px-4 py-2.5 text-sm">
                <span className="capitalize text-[#39203c]">{inv.packageTier} · K{inv.amountZmw}</span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${inv.status === "paid" ? "bg-emerald-100 text-emerald-800" : inv.status === "failed" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}`}>{inv.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
