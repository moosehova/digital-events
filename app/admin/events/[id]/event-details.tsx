"use client";

import Link from "next/link";
import { EventWorkspaceNav } from "@/components/admin/event-workspace-nav";
import { useCallback, useEffect, useState } from "react";

type EventData = {
  id: string; slug: string; title: string | null; partnerOne: string; partnerTwo: string;
  eventDate: string; timezone: string; theme: string; status: string;
  ceremonyName: string | null; ceremonyAddress: string | null;
  receptionName: string | null; receptionAddress: string | null;
  mapUrl: string | null; story: string | null; publishedAt: string | null;
  createdAt: string; updatedAt: string; coupleId: string; coupleName: string;
  email: string; phone: string | null; coupleStatus: string;
};

const themes = [
  { id: "royal", label: "Royal Plum" }, { id: "ivory", label: "Classic Ivory" },
  { id: "emerald", label: "Emerald Night" }, { id: "chitenge", label: "Chitenge Bold" },
  { id: "blush", label: "Blush Romance" }, { id: "sage", label: "Garden Sage" },
];

function localDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lusaka", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

const field = "mt-2 w-full rounded-xl border border-[#e8dfe8] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#956d97] focus:ring-2 focus:ring-[#f3eaf3]";

export function EventDetails({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventData | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load event.");
      const item = data.event as EventData;
      setEvent(item);
      setForm({
        partnerOne: item.partnerOne, partnerTwo: item.partnerTwo, email: item.email,
        phone: item.phone ?? "", eventDate: localDateTime(item.eventDate), theme: item.theme,
        title: item.title ?? "", ceremonyName: item.ceremonyName ?? "",
        ceremonyAddress: item.ceremonyAddress ?? "", receptionName: item.receptionName ?? "",
        receptionAddress: item.receptionAddress ?? "", mapUrl: item.mapUrl ?? "", story: item.story ?? "",
      });
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load event."); }
    finally { setLoading(false); }
  }, [eventId]);

  useEffect(() => { void load(); }, [load]);

  function update(key: string, value: string) { setForm((current) => ({ ...current, [key]: value })); }

  async function save(eventSubmit: React.FormEvent<HTMLFormElement>) {
    eventSubmit.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save changes.");
      setNotice("Event details saved successfully.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save changes."); }
    finally { setSaving(false); }
  }

  if (loading) return <main className="min-h-screen bg-[#f7f4f7] p-8 text-center text-sm text-[#887a88]">Loading event details…</main>;
  if (!event) return <main className="min-h-screen bg-[#f7f4f7] p-8"><p className="text-red-700">{error || "Event not found."}</p><Link href="/admin/events" className="mt-4 inline-block text-sm font-semibold text-[#765179]">← Back to events</Link></main>;

  return (
    <main className="min-h-screen bg-[#f7f4f7] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <header className="border-b border-[#eee7ee] bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
        <div><p className="text-sm font-bold tracking-wide">DIGITAL EVENTS</p><p className="text-xs text-[#988898]">Event details</p></div>
        <div className="flex gap-2"><Link href={`/admin/events/${eventId}/invitation`} className="rounded-xl bg-[#512653] px-4 py-2 text-sm font-semibold text-white">Edit invitation</Link><Link href="/admin/events" className="rounded-xl border border-[#eadfea] px-4 py-2 text-sm font-semibold text-[#765179]">← All events</Link></div>
      </div></header>
      <div className="mx-auto max-w-5xl px-5 py-9 sm:px-8">\n        <EventWorkspaceNav eventId={eventId} active="details" />
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold tracking-[0.2em] text-[#956d97]">EVENT WORKSPACE · {event.status.toUpperCase()}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">{event.partnerOne} & {event.partnerTwo}</h1>
            <p className="mt-2 text-sm text-[#887a88]">Invitation link slug: <span className="font-medium text-[#765179]">{event.slug}</span></p>
          </div>
          <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${event.status === "published" ? "bg-emerald-50 text-emerald-700" : event.status === "archived" ? "bg-slate-100 text-slate-600" : "bg-amber-50 text-amber-700"}`}>{event.status}</span>
        </div>
        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {notice && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
        <form onSubmit={save} className="space-y-6">
          <section className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-lg font-semibold">Couple details</h2><p className="mt-1 text-sm text-[#988898]">Contact information for this wedding.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">Partner one<input required className={field} value={form.partnerOne ?? ""} onChange={(e) => update("partnerOne", e.target.value)} /></label>
              <label className="text-sm font-medium">Partner two<input required className={field} value={form.partnerTwo ?? ""} onChange={(e) => update("partnerTwo", e.target.value)} /></label>
              <label className="text-sm font-medium">Contact email<input required type="email" className={field} value={form.email ?? ""} onChange={(e) => update("email", e.target.value)} /></label>
              <label className="text-sm font-medium">Phone number<input className={field} value={form.phone ?? ""} onChange={(e) => update("phone", e.target.value)} placeholder="+260…" /></label>
            </div>
          </section>
          <section className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-lg font-semibold">Wedding details</h2><p className="mt-1 text-sm text-[#988898]">Date, invitation styling and venue information.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">Wedding date and time<input required type="datetime-local" className={field} value={form.eventDate ?? ""} onChange={(e) => update("eventDate", e.target.value)} /></label>
              <label className="text-sm font-medium">Invitation theme<select className={field} value={form.theme ?? "ivory"} onChange={(e) => update("theme", e.target.value)}>{themes.map((theme) => <option key={theme.id} value={theme.id}>{theme.label}</option>)}</select></label>
              <label className="text-sm font-medium sm:col-span-2">Event title<input className={field} value={form.title ?? ""} onChange={(e) => update("title", e.target.value)} placeholder="The wedding celebration of…" /></label>
              <label className="text-sm font-medium">Ceremony venue<input className={field} value={form.ceremonyName ?? ""} onChange={(e) => update("ceremonyName", e.target.value)} /></label>
              <label className="text-sm font-medium">Ceremony address<input className={field} value={form.ceremonyAddress ?? ""} onChange={(e) => update("ceremonyAddress", e.target.value)} /></label>
              <label className="text-sm font-medium">Reception venue<input className={field} value={form.receptionName ?? ""} onChange={(e) => update("receptionName", e.target.value)} /></label>
              <label className="text-sm font-medium">Reception address<input className={field} value={form.receptionAddress ?? ""} onChange={(e) => update("receptionAddress", e.target.value)} /></label>
              <label className="text-sm font-medium sm:col-span-2">Google Maps link<input type="url" className={field} value={form.mapUrl ?? ""} onChange={(e) => update("mapUrl", e.target.value)} placeholder="https://maps.google.com/…" /></label>
              <label className="text-sm font-medium sm:col-span-2">Couple's story<textarea rows={5} className={field} value={form.story ?? ""} onChange={(e) => update("story", e.target.value)} placeholder="Share their story for the invitation…" /></label>
            </div>
          </section>
          <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-[#988898]">Changes save to the existing couple and invitation records. No duplicate event is created.</p>
            <button disabled={saving} className="rounded-xl bg-[#512653] px-6 py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-60">{saving ? "Saving changes…" : "Save event changes"}</button>
          </div>
        </form>
        <div className="mt-6 text-xs text-[#aa9daa]">Created {new Date(event.createdAt).toLocaleString()} · Last updated {new Date(event.updatedAt).toLocaleString()}</div>
      </div>
    </main>
  );
}
