"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { GuestPayments } from "./guest-payments";

type Guest = { id: string; fullName: string; email: string | null; phone: string | null; inviteCode: string; maxGuests: number; response?: string | null; guestCount?: number | null; respondedAt?: string | null; selectedPriceName?: string | null; selectedPriceAmountZmw?: string | null };
type Reply = { id: string; guestName: string; response: "accepted" | "declined" | "maybe"; guestCount: number; message: string | null; submittedAt: string; guestId: string | null };
type GuestData = { event: { slug: string }; guests: Guest[]; counts: { total: number; responded: number; pending: number; accepted: number; declined: number; attending: number } };
type RsvpData = { event: { slug: string; title: string | null; partnerOne: string; partnerTwo: string; status: string }; counts: { total: number; accepted: number; declined: number; maybe: number; attending: number }; responses: Reply[] };

const fmt = (value: string) => new Intl.DateTimeFormat("en-ZM", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lusaka" }).format(new Date(value));
const inviteUrl = (slug: string, code: string) => `${window.location.origin}/i/${slug}?code=${encodeURIComponent(code)}`;

export function GuestRsvpManager({ eventId }: { eventId: string }) {
  const [rsvps, setRsvps] = useState<RsvpData | null>(null);
  const [guestData, setGuestData] = useState<GuestData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [maxGuests, setMaxGuests] = useState("1");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Guest | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [replyResponse, guestResponse] = await Promise.all([
        fetch(`/api/admin/events/${eventId}/rsvps`, { cache: "no-store" }),
        fetch(`/api/admin/events/${eventId}/guests`, { cache: "no-store" }),
      ]);
      const [replyData, guests] = await Promise.all([replyResponse.json(), guestResponse.json()]);
      if (!replyResponse.ok) throw new Error(replyData.error || "Could not load guest replies.");
      if (!guestResponse.ok) throw new Error(guests.error || "Could not load invitation guests.");
      setRsvps(replyData as RsvpData); setGuestData(guests as GuestData);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load guest data."); }
    finally { setLoading(false); }
  }, [eventId]);
  useEffect(() => { void load(); }, [load]);

  const visibleReplies = useMemo(() => (rsvps?.responses ?? []).filter((row) => {
    const matchesFilter = filter === "all" || row.response === filter;
    const matchesSearch = row.guestName.toLowerCase().includes(search.toLowerCase()) || (row.message ?? "").toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  }), [rsvps, filter, search]);

  const visibleGuests = useMemo(() => (guestData?.guests ?? []).filter((guest) =>
    guest.fullName.toLowerCase().includes(search.toLowerCase()) || (guest.email ?? "").toLowerCase().includes(search.toLowerCase()) || (guest.phone ?? "").includes(search)
  ), [guestData, search]);

  function resetForm() { setName(""); setEmail(""); setPhone(""); setMaxGuests("1"); setEditing(null); setFormError(""); }
  async function saveGuest(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setFormError(""); setNotice("");
    try {
      const endpoint = editing ? `/api/admin/events/${eventId}/guests/${editing.id}` : `/api/admin/events/${eventId}/guests`;
      const response = await fetch(endpoint, { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName: name, email, phone, maxGuests: Number(maxGuests) }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save guest.");
      resetForm(); setNotice(editing ? "Guest details updated." : "Guest added and invitation link created."); await load();
    } catch (e) { setFormError(e instanceof Error ? e.message : "Could not save guest."); }
    finally { setSaving(false); }
  }
  async function removeGuest(guest: Guest) {
    if (!window.confirm(`Archive ${guest.fullName} from this invitation list? Their personal invitation link will stop working. Their RSVP history will be retained.`)) return;
    const response = await fetch(`/api/admin/events/${eventId}/guests/${guest.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) { setError(result.error || "Could not remove guest."); return; }
    setNotice("Guest archived. Their RSVP history has been retained."); await load();
  }
  async function copyLink(guest: Guest) {
    if (!guestData) return;
    await navigator.clipboard.writeText(inviteUrl(guestData.event.slug, guest.inviteCode));
    setNotice(`Invitation link copied for ${guest.fullName}.`);
  }
  function exportCsv() {
    if (!guestData) return;
    const rows = [["Guest name", "Email", "Phone", "Maximum guests", "RSVP status", "Guests attending"], ...visibleGuests.map((g) => [g.fullName, g.email ?? "", g.phone ?? "", g.maxGuests, g.response ?? "pending", g.guestCount ?? ""])];
    const csv = rows.map((line) => line.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = `guest-list-${guestData.event.slug}.csv`; a.click(); URL.revokeObjectURL(url);
  }

  return <main className="min-h-screen bg-[#f8f6f8] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
    <div className="mx-auto max-w-6xl px-5 py-7 sm:px-8 sm:py-9">
      <div className="mb-7 flex flex-col gap-4 rounded-3xl border border-[#eadfea] bg-white p-5 shadow-[0_4px_20px_rgba(45,20,49,0.035)] sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#956d97]">Guest responses <span className="mx-1 text-[#d8cbd9]">/</span> Step 04</p><h1 className="mt-2 text-2xl font-semibold tracking-tight">Guest management</h1><p className="mt-1.5 text-sm text-[#887a88]">{rsvps?.event.title || (rsvps ? `${rsvps.event.partnerOne} & ${rsvps.event.partnerTwo}` : "Manage invitations and attendance")}</p></div>
        <button onClick={() => void load()} disabled={loading} className="rounded-xl border border-[#e8dfe8] bg-white px-4 py-2.5 text-sm font-semibold text-[#765179] transition hover:bg-[#fbf8fb] disabled:opacity-50">↻ Refresh data</button>
      </div>
      {loading && <p className="py-16 text-center text-sm text-[#887a88]">Loading guest list…</p>}
      {!loading && error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}<button onClick={() => void load()} className="ml-3 font-semibold underline">Try again</button></div>}
      {!loading && rsvps && guestData && <>
        <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-2xl border border-[#eee7ee] bg-white p-4"><p className="text-xs text-[#887a88]">Invited guests</p><p className="mt-2 text-2xl font-semibold tabular-nums">{guestData.counts.total}</p><p className="mt-1 text-[11px] text-[#988898]">Personal invitations</p></div>
          <div className="rounded-2xl border border-[#eee7ee] bg-white p-4"><p className="text-xs text-[#887a88]">Responded</p><p className="mt-2 text-2xl font-semibold tabular-nums">{guestData.counts.responded}</p><p className="mt-1 text-[11px] text-[#988898]">Guests who replied</p></div>
          <div className="rounded-2xl border border-[#eee7ee] bg-white p-4"><p className="text-xs text-[#887a88]">Pending</p><p className="mt-2 text-2xl font-semibold tabular-nums">{guestData.counts.pending}</p><p className="mt-1 text-[11px] text-[#988898]">Awaiting a reply</p></div>
          <div className="rounded-2xl border border-[#eee7ee] bg-white p-4"><p className="text-xs text-[#887a88]">Accepted</p><p className="mt-2 text-2xl font-semibold tabular-nums">{guestData.counts.accepted}</p><p className="mt-1 text-[11px] text-[#988898]">Invitations accepted</p></div>
          <div className="rounded-2xl border border-[#eee7ee] bg-white p-4"><p className="text-xs text-[#887a88]">Attending seats</p><p className="mt-2 text-2xl font-semibold tabular-nums">{guestData.counts.attending}</p><p className="mt-1 text-[11px] text-[#988898]">Confirmed attendance</p></div>
        </div>
        <section className="mb-7 rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
          <div className="mb-4"><p className="text-xs font-bold tracking-[0.16em] text-[#956d97]">{editing ? "EDIT INVITEE" : "ADD TO GUEST LIST"}</p><h2 className="mt-1 text-xl font-semibold">{editing ? "Update guest details" : "Create a personal invitation"}</h2><p className="mt-1 text-sm text-[#887a88]">Each guest receives a unique private link. Their RSVP is tied to that invitation.</p></div>
          <form onSubmit={saveGuest} className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder="Guest full name" className="rounded-xl border border-[#eadfea] px-3 py-3 text-sm outline-none focus:border-[#956d97]" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" className="rounded-xl border border-[#eadfea] px-3 py-3 text-sm outline-none focus:border-[#956d97]" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (optional)" className="rounded-xl border border-[#eadfea] px-3 py-3 text-sm outline-none focus:border-[#956d97]" />
            <select value={maxGuests} onChange={(e) => setMaxGuests(e.target.value)} className="rounded-xl border border-[#eadfea] px-3 py-3 text-sm"><option value="1">1 person allowed</option>{Array.from({length:19},(_,i)=><option key={i+2} value={String(i+2)}>{i+2} people allowed</option>)}</select>
            <div className="flex gap-2"><button disabled={saving} className="flex-1 rounded-xl bg-[#512653] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : editing ? "Save changes" : "Add guest"}</button>{editing && <button type="button" onClick={resetForm} className="rounded-xl border border-[#eadfea] px-3 text-sm">Cancel</button>}</div>
          </form>
          {formError && <p role="alert" className="mt-3 text-sm text-red-600">{formError}</p>}{notice && <p role="status" className="mt-3 text-sm text-emerald-700">{notice}</p>}
        </section>
        <GuestPayments eventId={eventId} guests={guestData.guests.map(g => ({ id: g.id, fullName: g.fullName }))} />
        <section className="overflow-hidden rounded-2xl border border-[#eee7ee] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#f0eaf0] p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold">Invitation list</h2><p className="mt-1 text-xs text-[#988898]">{visibleGuests.length} of {guestData.guests.length} guests</p></div><div className="flex flex-col gap-2 sm:flex-row"><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search guests…" className="rounded-xl border border-[#eadfea] px-3 py-2 text-sm sm:w-56" /><button onClick={exportCsv} disabled={!visibleGuests.length} className="rounded-xl border border-[#eadfea] px-4 py-2 text-sm font-semibold text-[#765179] disabled:opacity-40">Export guest list</button></div></div>
          {visibleGuests.length ? <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-[#faf7fa] text-xs uppercase tracking-wide text-[#988898]"><tr><th className="px-5 py-3">Guest</th><th className="px-5 py-3">Allowance</th><th className="px-5 py-3">RSVP</th><th className="px-5 py-3">Selected price</th><th className="px-5 py-3">Invitation link</th><th className="px-5 py-3">Actions</th></tr></thead><tbody className="divide-y divide-[#f2edf2]">{visibleGuests.map((guest)=><tr key={guest.id}><td className="px-5 py-4"><p className="font-semibold">{guest.fullName}</p><p className="mt-1 text-xs text-[#988898]">{guest.email || guest.phone || "No contact details"}</p></td><td className="px-5 py-4">{guest.maxGuests} {guest.maxGuests===1?"person":"people"}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${guest.response==="accepted"?"bg-emerald-50 text-emerald-700":guest.response==="declined"?"bg-rose-50 text-rose-700":"bg-amber-50 text-amber-700"}`}>{guest.response || "Pending"}</span>{guest.response==="accepted" && <p className="mt-1 text-xs text-[#887a88]">{guest.guestCount} attending</p>}</td><td className="px-5 py-4">{guest.selectedPriceName ? <><span className="text-xs font-semibold">{guest.selectedPriceName}</span><p className="text-xs text-[#887a88]">K{Number(guest.selectedPriceAmountZmw || 0).toLocaleString("en-ZM", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p></> : <span className="text-xs text-[#887a88]">Not selected</span>}</td><td className="px-5 py-4"><span className="text-xs text-[#887a88]">Personal link ready</span></td><td className="px-5 py-4"><div className="flex gap-2"><button onClick={()=>void copyLink(guest)} className="rounded-lg bg-[#f3edf3] px-3 py-2 text-xs font-semibold text-[#765179]">Copy link</button><button onClick={()=>{setEditing(guest);setName(guest.fullName);setEmail(guest.email||"");setPhone(guest.phone||"");setMaxGuests(String(guest.maxGuests));window.scrollTo({top:0,behavior:"smooth"});}} className="rounded-lg border border-[#eadfea] px-3 py-2 text-xs font-semibold">Edit</button><button onClick={()=>void removeGuest(guest)} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">Remove</button></div></td></tr>)}</tbody></table></div> : <div className="px-5 py-12 text-center"><p className="font-semibold">No guests added yet</p><p className="mt-2 text-sm text-[#988898]">Add your first guest above to create a personal invitation link.</p></div>}
        </section>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold tracking-[0.16em] text-[#956d97]">RSVP ACTIVITY</p><h2 className="mt-1 text-2xl font-semibold">Guest responses</h2><p className="mt-1 text-sm text-[#887a88]">{rsvps.counts.total} replies · {rsvps.counts.attending} attending seats</p></div><button onClick={()=>{setFilter("all");setSearch("");}} className="text-sm font-semibold text-[#765179] underline">Clear filters</button></div>
        <section className="mt-4 overflow-hidden rounded-2xl border border-[#eee7ee] bg-white shadow-sm"><div className="flex flex-col gap-3 border-b border-[#f0eaf0] p-5 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="font-semibold">Reply list</h3><p className="mt-1 text-xs text-[#988898]">{visibleReplies.length} matching replies</p></div><div className="flex flex-col gap-2 sm:flex-row"><select value={filter} onChange={(e)=>setFilter(e.target.value)} className="rounded-xl border border-[#eadfea] px-3 py-2 text-sm"><option value="all">All replies</option><option value="accepted">Accepted</option><option value="declined">Declined</option><option value="maybe">Maybe</option></select></div></div>
          {visibleReplies.length ? <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-[#faf7fa] text-xs uppercase tracking-wide text-[#988898]"><tr><th className="px-5 py-3">Guest</th><th className="px-5 py-3">Reply</th><th className="px-5 py-3">Attending</th><th className="px-5 py-3">Message</th><th className="px-5 py-3">Received</th></tr></thead><tbody className="divide-y divide-[#f2edf2]">{visibleReplies.map(row=><tr key={row.id}><td className="px-5 py-4 font-semibold">{row.guestName}</td><td className="px-5 py-4">{row.response}</td><td className="px-5 py-4">{row.guestCount}</td><td className="px-5 py-4">{row.message||"—"}</td><td className="px-5 py-4 text-xs">{fmt(row.submittedAt)}</td></tr>)}</tbody></table></div> : <p className="px-5 py-10 text-center text-sm text-[#988898]">No matching RSVP replies yet.</p>}
        </section>
      </>}
    </div>
  </main>;
}
