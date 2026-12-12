"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EventWorkspaceNav } from "@/components/admin/event-workspace-nav";

type ResponseRow = { id: string; guestName: string; response: "accepted" | "declined" | "maybe"; guestCount: number; message: string | null; submittedAt: string; guestId: string | null };
type Data = { event: { id: string; slug: string; title: string | null; partnerOne: string; partnerTwo: string; status: string }; counts: { total: number; accepted: number; declined: number; maybe: number; attending: number }; responses: ResponseRow[] };

const number = (value: number) => new Intl.NumberFormat("en").format(value);
const date = (value: string) => new Intl.DateTimeFormat("en-ZM", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lusaka" }).format(new Date(value));

export function GuestRsvpManager({ eventId }: { eventId: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}/rsvps`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load guest replies.");
      setData(result as Data);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load guest replies."); }
    finally { setLoading(false); }
  }, [eventId]);

  useEffect(() => { void load(); }, [load]);

  const visible = useMemo(() => (data?.responses ?? []).filter((row) => {
    const matchesFilter = filter === "all" || row.response === filter;
    const matchesSearch = row.guestName.toLowerCase().includes(search.toLowerCase()) || (row.message ?? "").toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  }), [data, filter, search]);

  function exportCsv() {
    if (!data) return;
    const fields = ["Guest name", "Response", "Guests attending", "Message", "Submitted"];
    const rows = visible.map((row) => [row.guestName, row.response, row.guestCount, row.message ?? "", date(row.submittedAt)]);
    const csv = [fields, ...rows].map((line) => line.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = `rsvps-${data.event.slug}.csv`; anchor.click();
    URL.revokeObjectURL(url);
  }

  const cards = data ? [
    { label: "Total replies", value: data.counts.total, note: "Responses received" },
    { label: "Accepted", value: data.counts.accepted, note: "Guests who said yes" },
    { label: "Declined", value: data.counts.declined, note: "Guests who cannot attend" },
    { label: "Attending seats", value: data.counts.attending, note: "People included in accepted replies" },
  ] : [];

  return <main className="min-h-screen bg-[#f7f4f7] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
    <header className="border-b border-[#eee7ee] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
      <div><p className="text-sm font-bold tracking-wide">DIGITAL EVENTS</p><p className="text-xs text-[#988898]">Guest RSVP management</p></div>
      <Link href={`/admin/events/${eventId}/preview`} className="rounded-xl border border-[#eadfea] px-4 py-2 text-sm font-semibold text-[#765179]">← Back to preview</Link>
    </div></header>
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <EventWorkspaceNav eventId={eventId} active="guests" />
      {loading && <p className="py-16 text-center text-sm text-[#887a88]">Loading guest replies…</p>}
      {!loading && error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}<button onClick={() => void load()} className="ml-3 font-semibold underline">Try again</button></div>}
      {!loading && data && <>
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold tracking-[0.2em] text-[#956d97]">STEP 04 · GUESTS</p><h1 className="mt-2 text-3xl font-semibold">Guest responses</h1><p className="mt-2 text-sm text-[#887a88]">{data.event.title || `${data.event.partnerOne} & ${data.event.partnerTwo}`} · {data.event.status === "published" ? "Public invitation" : "Draft invitation"}</p></div>
          <div className="flex flex-wrap gap-2"><button onClick={() => void load()} className="rounded-xl border border-[#eadfea] bg-white px-4 py-2.5 text-sm font-semibold text-[#765179]">↻ Refresh</button><button onClick={exportCsv} disabled={!visible.length} className="rounded-xl bg-[#512653] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">↓ Export CSV</button></div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => <section key={card.label} className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm"><p className="text-sm text-[#887a88]">{card.label}</p><p className="mt-2 text-3xl font-semibold tabular-nums">{number(card.value)}</p><p className="mt-1 text-xs text-[#aa9daa]">{card.note}</p></section>)}</div>
        <div className="mt-6 rounded-2xl border border-[#eee7ee] bg-[#fffdf7] p-4 text-sm leading-6 text-[#796a50]"><strong>About pending replies:</strong> this view lists replies received through the public invitation. Because guests currently reply by entering their names rather than using unique invite links, the system cannot reliably match each reply to an invitation list or calculate who has not responded.</div>
        <section className="mt-6 overflow-hidden rounded-2xl border border-[#eee7ee] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#f0eaf0] p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold">Reply list</h2><p className="mt-1 text-xs text-[#988898]">{visible.length} of {data.responses.length} responses</p></div><div className="flex flex-col gap-2 sm:flex-row"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search names or messages…" className="min-w-0 rounded-xl border border-[#eadfea] px-3 py-2 text-sm outline-none focus:border-[#956d97] sm:w-64" /><select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-[#eadfea] px-3 py-2 text-sm text-[#765179]"><option value="all">All responses</option><option value="accepted">Accepted</option><option value="declined">Declined</option><option value="maybe">Maybe</option></select></div></div>
          {visible.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-[#faf7fa] text-xs uppercase tracking-wide text-[#988898]"><tr><th className="px-5 py-3 font-semibold">Guest</th><th className="px-5 py-3 font-semibold">Reply</th><th className="px-5 py-3 font-semibold">Attending</th><th className="px-5 py-3 font-semibold">Message</th><th className="px-5 py-3 font-semibold">Received</th></tr></thead><tbody className="divide-y divide-[#f2edf2]">{visible.map((row) => <tr key={row.id} className="align-top"><td className="px-5 py-4 font-semibold">{row.guestName}{row.guestId && <span className="ml-2 rounded-full bg-[#f2edf2] px-2 py-1 text-[10px] text-[#765179]">Linked invite</span>}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${row.response === "accepted" ? "bg-emerald-50 text-emerald-700" : row.response === "declined" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>{row.response}</span></td><td className="px-5 py-4 tabular-nums">{row.response === "accepted" ? number(row.guestCount) : "—"}</td><td className="max-w-xs whitespace-pre-wrap px-5 py-4 text-[#796d79]">{row.message || "—"}</td><td className="whitespace-nowrap px-5 py-4 text-xs text-[#887a88]">{date(row.submittedAt)}</td></tr>)}</tbody></table></div> : <div className="px-5 py-14 text-center"><p className="font-semibold">{data.responses.length ? "No matching replies" : "No replies yet"}</p><p className="mt-2 text-sm text-[#988898]">{data.responses.length ? "Try changing your search or filter." : "Guest responses will appear here once someone replies to the published invitation."}</p></div>}
        </section>
      </>}
    </div>
  </main>;
}
