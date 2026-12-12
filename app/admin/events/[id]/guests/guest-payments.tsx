"use client";
import { useCallback, useEffect, useState } from "react";

type Guest = { id: string; fullName: string };
type Price = { id: string; name: string; amountZmw: string; isActive: boolean };
type Account = { accountId: string; guestId: string | null; guestName: string; amountDueZmw: string; amountPaidZmw: string; balanceZmw: string; paymentCount: number; status: string; source: string; needsReview: boolean; reviewReason: string | null };
type History = { id: string; amountZmw: string; paymentMethod: string; transactionReference: string | null; receivedAt: string; guestName: string };
type Data = { accounts: Account[]; history: History[]; totals: { expectedZmw: string; collectedZmw: string } };
const money = (v: string | number) => {
  const n = Number(v || 0);
  return (n < 0 ? "-K" : "K") + Math.abs(n).toLocaleString("en-ZM", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export function GuestPayments({ eventId, guests }: { eventId: string; guests: Guest[] }) {
  const [prices, setPrices] = useState<Price[]>([]);
  const [data, setData] = useState<Data | null>(null);
  const [name, setName] = useState("Single");
  const [priceType, setPriceType] = useState("Single");
  const [price, setPrice] = useState("");
  const [guestForPrice, setGuestForPrice] = useState("");
  const [priceForGuest, setPriceForGuest] = useState("");
  const [guestForPayment, setGuestForPayment] = useState("");
  const [paymentGuestSearch, setPaymentGuestSearch] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const [pr, pa] = await Promise.all([
      fetch("/api/admin/events/" + eventId + "/pricing", { cache: "no-store" }),
      fetch("/api/admin/events/" + eventId + "/payments", { cache: "no-store" })
    ]);
    const [pd, ad] = await Promise.all([pr.json(), pa.json()]);
    if (!pr.ok) throw new Error(pd.error || "Could not load prices.");
    if (!pa.ok) throw new Error(ad.error || "Could not load payments.");
    setPrices(pd.pricingOptions); setData(ad);
  }, [eventId]);
  useEffect(() => { void load().catch(e => setError(e.message)); }, [load]);

  async function submit(url: string, body: Record<string, unknown>, success: string) {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save.");
      await load(); setMessage(success);
      return true;
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save."); return false; }
    finally { setBusy(false); }
  }

  return <section className="mb-7 rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
    <div className="mb-5"><p className="text-xs font-bold tracking-[0.16em] text-[#956d97]">EVENT COLLECTIONS</p><h2 className="mt-1 text-xl font-semibold">Guest pricing & payments</h2><p className="mt-1 text-sm text-[#887a88]">These are prices for this wedding, separate from Digital Events subscription packages. Record instalments without losing payment history.</p></div>
    <div className="mb-5 grid gap-3 sm:grid-cols-3">
      <div className="rounded-xl bg-[#faf7fa] p-4"><p className="text-xs text-[#887a88]">Expected</p><p className="mt-1 text-xl font-semibold">{money(data?.totals.expectedZmw || 0)}</p></div>
      <div className="rounded-xl bg-[#faf7fa] p-4"><p className="text-xs text-[#887a88]">Collected</p><p className="mt-1 text-xl font-semibold">{money(data?.totals.collectedZmw || 0)}</p></div>
      <div className="rounded-xl bg-[#faf7fa] p-4"><p className="text-xs text-[#887a88]">Outstanding</p><p className="mt-1 text-xl font-semibold">{money(Number(data?.totals.expectedZmw || 0) - Number(data?.totals.collectedZmw || 0))}</p></div>
    </div>
    <form className="grid gap-2 sm:grid-cols-[150px_1fr_160px_auto]" onSubmit={async e => { e.preventDefault(); const label = priceType === "Custom" ? name.trim() : priceType; if (await submit("/api/admin/events/" + eventId + "/pricing", { name: label, amountZmw: price }, "Event price added.")) { setName(""); setPrice(""); setPriceType("Single"); } }}>
      <select value={priceType} onChange={e => { setPriceType(e.target.value); setName(e.target.value === "Custom" ? "" : e.target.value); }} className="rounded-xl border border-[#eadfea] px-3 py-3 text-sm"><option value="Single">Single</option><option value="Couple">Couple</option><option value="Custom">Custom</option></select>
      {priceType === "Custom" ? <input required maxLength={80} value={name} onChange={e => setName(e.target.value)} placeholder="Custom name e.g. Family table" className="rounded-xl border border-[#eadfea] px-3 py-3 text-sm" /> : <div className="flex items-center rounded-xl bg-[#faf7fa] px-3 py-3 text-sm font-semibold text-[#765179]">{priceType} price</div>}
      <input required type="number" min="0.01" step="0.01" value={price} onChange={e => setPrice(e.target.value)} placeholder="Amount (ZMW)" className="rounded-xl border border-[#eadfea] px-3 py-3 text-sm" />
      <button disabled={busy} className="rounded-xl bg-[#512653] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">Add price</button>
    </form>
    <div className="mt-3 flex flex-wrap gap-2">{prices.map(p => <span key={p.id} className="rounded-full bg-[#f3edf3] px-3 py-1.5 text-xs font-semibold text-[#765179]">{p.name}: {money(p.amountZmw)}</span>)}</div>
    <div className="mt-6 grid gap-3 lg:grid-cols-2">
      <form className="rounded-xl border border-[#eee7ee] p-4" onSubmit={async e => { e.preventDefault(); await submit("/api/admin/events/" + eventId + "/payments", { action: "assign", guestId: guestForPrice, pricingOptionId: priceForGuest }, "Price assigned to guest."); }}>
        <h3 className="font-semibold">Assign a price</h3><p className="mb-3 mt-1 text-xs text-[#887a88]">Set the amount expected from an invited guest.</p>
        <select required value={guestForPrice} onChange={e => setGuestForPrice(e.target.value)} className="mb-2 w-full rounded-xl border border-[#eadfea] px-3 py-3 text-sm"><option value="">Select guest</option>{guests.map(g => <option key={g.id} value={g.id}>{g.fullName}</option>)}</select>
        <select required value={priceForGuest} onChange={e => setPriceForGuest(e.target.value)} className="mb-3 w-full rounded-xl border border-[#eadfea] px-3 py-3 text-sm"><option value="">Select price</option>{prices.filter(p => p.isActive).map(p => <option key={p.id} value={p.id}>{p.name} · {money(p.amountZmw)}</option>)}</select>
        <button disabled={busy || !prices.length || !guests.length} className="w-full rounded-xl border border-[#d9c8da] px-4 py-2.5 text-sm font-semibold text-[#765179] disabled:opacity-40">Assign price</button>
      </form>
      <form className="rounded-xl border border-[#eee7ee] p-4" onSubmit={async e => { e.preventDefault(); if (await submit("/api/admin/events/" + eventId + "/payments", { guestId: guestForPayment, amountZmw: amount, paymentMethod: method, transactionReference: reference, notes }, "Payment recorded.")) { setAmount(""); setReference(""); setNotes(""); } }}>
        <h3 className="font-semibold">Record a payment</h3><p className="mb-3 mt-1 text-xs text-[#887a88]">For payments already received. This does not charge a guest online.</p>
        <label className="mb-2 block"><span className="sr-only">Search guests</span><div className="relative"><input type="search" value={paymentGuestSearch} onChange={e => { setPaymentGuestSearch(e.target.value); setGuestForPayment(""); }} placeholder="Search guest by name..." className="w-full rounded-xl border border-[#eadfea] px-3 py-3 pl-10 text-sm outline-none focus:border-[#956d97]" /><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#988898]">⌕</span></div></label>
        <select required value={guestForPayment} onChange={e => setGuestForPayment(e.target.value)} className="mb-2 w-full rounded-xl border border-[#eadfea] px-3 py-3 text-sm"><option value="">Select guest ({guests.filter(g => g.fullName.toLowerCase().includes(paymentGuestSearch.trim().toLowerCase())).length} found)</option>{guests.filter(g => g.fullName.toLowerCase().includes(paymentGuestSearch.trim().toLowerCase())).map(g => <option key={g.id} value={g.id}>{g.fullName}</option>)}</select>
        <div className="grid grid-cols-2 gap-2"><input required type="number" min="0.01" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount (ZMW)" className="rounded-xl border border-[#eadfea] px-3 py-3 text-sm" /><select value={method} onChange={e => setMethod(e.target.value)} className="rounded-xl border border-[#eadfea] px-3 py-3 text-sm"><option value="cash">Cash</option><option value="mobile_money">Mobile money</option><option value="bank_transfer">Bank transfer</option><option value="other">Other</option></select></div>
        <input value={reference} onChange={e => setReference(e.target.value)} placeholder="Transaction reference (optional)" className="mt-2 w-full rounded-xl border border-[#eadfea] px-3 py-3 text-sm" />
        <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes (optional)" className="mt-2 w-full rounded-xl border border-[#eadfea] px-3 py-3 text-sm" />
        <button disabled={busy || !guests.length} className="mt-3 w-full rounded-xl bg-[#512653] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Save payment received</button>
      </form>
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}{message && <p role="status" className="mt-3 text-sm text-emerald-700">{message}</p>}
    <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-[#faf7fa] text-xs uppercase tracking-wide text-[#988898]"><tr><th className="px-3 py-3">Guest</th><th className="px-3 py-3">Due</th><th className="px-3 py-3">Paid</th><th className="px-3 py-3">Balance</th><th className="px-3 py-3">Status</th></tr></thead><tbody className="divide-y divide-[#f2edf2]">{(data?.accounts || []).map(a => <tr key={a.accountId} className={a.needsReview ? "bg-amber-50" : undefined}><td className="px-3 py-3 font-semibold">{a.guestName}<p className="text-xs font-normal text-[#988898]">{a.paymentCount} payment(s) · {a.source === "guest_rsvp" ? "guest-selected" : "admin-assigned"}</p>{a.needsReview && <p className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-700">⚠ {a.reviewReason || "Needs review"}<button type="button" disabled={busy} onClick={() => submit("/api/admin/events/" + eventId + "/payments", { action: "resolve_review", accountId: a.accountId }, "Marked as reviewed.")} className="rounded-full border border-amber-300 bg-white px-2 py-0.5 font-semibold text-amber-800 disabled:opacity-50">Mark reviewed</button></p>}</td><td className="px-3 py-3">{money(a.amountDueZmw)}</td><td className="px-3 py-3">{money(a.amountPaidZmw)}</td><td className="px-3 py-3">{money(a.balanceZmw)}</td><td className="px-3 py-3"><span className="rounded-full bg-[#f3edf3] px-2.5 py-1 text-xs font-semibold">{a.status.replace("_", " ")}</span></td></tr>)}</tbody></table>{!data?.accounts.length && <p className="py-6 text-center text-sm text-[#988898]">Assign prices to guests to start tracking collections.</p>}</div>
    <div className="mt-5"><h3 className="mb-2 font-semibold">Recent payment history</h3>{data?.history.length ? <div className="space-y-2">{data.history.map(h => <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#faf7fa] px-3 py-2 text-xs"><span className="font-semibold">{h.guestName} · {money(h.amountZmw)} · {h.paymentMethod.replace("_", " ")}</span><span className="text-[#887a88]">{h.transactionReference || "No reference"} · {new Intl.DateTimeFormat("en-ZM", { dateStyle: "medium", timeZone: "Africa/Lusaka" }).format(new Date(h.receivedAt))}</span></div>)}</div> : <p className="text-xs text-[#988898]">No payments recorded yet.</p>}</div>
  </section>;
}
