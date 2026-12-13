"use client";

import { useCallback, useEffect, useState } from "react";

type Summary = {
  totals: { revenueCollected: string; paidCount: number; pendingAmount: string; pendingCount: number; failedCount: number; refundedAmount: string; refundedCount: number };
  byPackage: { packageTier: string; count: number; revenue: string }[];
  distribution: { packageTier: string; count: number }[];
};

type Invoice = {
  id: string;
  invitationId: string;
  packageTier: string;
  amountZmw: string;
  currency: string;
  method: string;
  status: string;
  failureReason: string | null;
  paidAt: string | null;
  createdAt: string;
  coupleName: string;
  coupleEmail: string;
};

const statusStyles: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  processing: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-700",
  cancelled: "bg-[#efe9ef] text-[#887a88]",
  refunded: "bg-[#efe9ef] text-[#887a88]",
};

export function BillingManager() {
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    try {
      const [invoicesRes, summaryRes] = await Promise.all([
        fetch("/api/admin/billing/invoices", { cache: "no-store" }),
        fetch("/api/admin/billing/summary", { cache: "no-store" }),
      ]);
      const invoicesData = await invoicesRes.json();
      const summaryData = await summaryRes.json();
      if (!invoicesRes.ok) throw new Error(invoicesData.error || "Could not load invoices.");
      setInvoices(invoicesData.invoices);
      if (summaryRes.ok) setSummary(summaryData);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load invoices."); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function act(id: string, action: "confirm" | "refund" | "cancel") {
    setBusyId(id); setError("");
    try {
      const response = await fetch(`/api/admin/billing/invoices/${id}/${action}`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Action failed.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Action failed."); }
    finally { setBusyId(""); }
  }

  if (error && !invoices) return <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  if (!invoices) return <p className="text-sm text-[#887a88]">Loading…</p>;

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#a08fa1]">Revenue collected</p>
            <p className="mt-2 text-2xl font-semibold text-[#39203c]">K{summary.totals.revenueCollected}</p>
            <p className="mt-1 text-xs text-[#887a88]">{summary.totals.paidCount} paid</p>
          </div>
          <div className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#a08fa1]">Pending</p>
            <p className="mt-2 text-2xl font-semibold text-amber-700">K{summary.totals.pendingAmount}</p>
            <p className="mt-1 text-xs text-[#887a88]">{summary.totals.pendingCount} invoices</p>
          </div>
          <div className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#a08fa1]">Failed</p>
            <p className="mt-2 text-2xl font-semibold text-red-700">{summary.totals.failedCount}</p>
            <p className="mt-1 text-xs text-[#887a88]">transactions</p>
          </div>
          <div className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-[#a08fa1]">Refunded</p>
            <p className="mt-2 text-2xl font-semibold text-[#887a88]">K{summary.totals.refundedAmount}</p>
            <p className="mt-1 text-xs text-[#887a88]">{summary.totals.refundedCount} invoices</p>
          </div>
        </div>
      )}

      {summary && summary.distribution.length > 0 && (
        <div className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#a08fa1]">Package distribution — all weddings</p>
          <div className="flex flex-wrap gap-4">
            {summary.distribution.map((d) => (
              <div key={d.packageTier} className="flex items-baseline gap-2">
                <span className="text-lg font-semibold text-[#39203c]">{d.count}</span>
                <span className="text-xs capitalize text-[#887a88]">{d.packageTier}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    <div className="overflow-hidden rounded-2xl border border-[#eee7ee] bg-white shadow-sm">
      {error && <p className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <table className="w-full text-left text-sm">
        <thead className="bg-[#faf6fa] text-xs font-bold uppercase tracking-wider text-[#a08fa1]">
          <tr>
            <th className="px-5 py-3">Couple</th>
            <th className="px-5 py-3">Package</th>
            <th className="px-5 py-3">Amount</th>
            <th className="px-5 py-3">Method</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3">Created</th>
            <th className="px-5 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f0eaf0]">
          {invoices.map((inv) => (
            <tr key={inv.id}>
              <td className="px-5 py-3"><p className="font-semibold text-[#39203c]">{inv.coupleName}</p><p className="text-xs text-[#a08fa1]">{inv.coupleEmail}</p></td>
              <td className="px-5 py-3 capitalize">{inv.packageTier}</td>
              <td className="px-5 py-3">K{inv.amountZmw}</td>
              <td className="px-5 py-3 capitalize">{inv.method.replace("_", " ")}</td>
              <td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusStyles[inv.status] || ""}`}>{inv.status}</span>{inv.failureReason && <p className="mt-1 text-xs text-red-600">{inv.failureReason}</p>}</td>
              <td className="px-5 py-3 text-xs text-[#887a88]">{new Date(inv.createdAt).toLocaleDateString()}</td>
              <td className="px-5 py-3">
                <div className="flex gap-2">
                  {(inv.status === "pending" || inv.status === "processing") && (
                    <>
                      <button disabled={busyId === inv.id} onClick={() => act(inv.id, "confirm")} className="rounded-lg border border-[#e8dfe8] px-3 py-1.5 text-xs font-semibold text-[#512653] hover:bg-[#faf6fa] disabled:opacity-60">Mark paid</button>
                      <button disabled={busyId === inv.id} onClick={() => act(inv.id, "cancel")} className="rounded-lg border border-[#e8dfe8] px-3 py-1.5 text-xs font-semibold text-[#887a88] hover:bg-[#faf6fa] disabled:opacity-60">Cancel</button>
                    </>
                  )}
                  {inv.status === "paid" && (
                    <button disabled={busyId === inv.id} onClick={() => act(inv.id, "refund")} className="rounded-lg border border-[#e8dfe8] px-3 py-1.5 text-xs font-semibold text-[#887a88] hover:bg-[#faf6fa] disabled:opacity-60">Record refund</button>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {invoices.length === 0 && <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-[#a08fa1]">No invoices yet.</td></tr>}
        </tbody>
      </table>
    </div>
    </div>
  );
}
