"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type EventRecord = {
  id: string;
  slug: string;
  title: string | null;
  partnerOne: string;
  partnerTwo: string;
  eventDate: string;
  theme: string;
  status: "draft" | "published" | "archived";
  ceremonyName?: string | null;
  coupleName?: string;
  contactEmail?: string;
  contactPhone?: string | null;
};

const themes = [
  { id: "royal", label: "Royal Plum" },
  { id: "ivory", label: "Classic Ivory" },
  { id: "emerald", label: "Emerald Night" },
  { id: "chitenge", label: "Chitenge Bold" },
  { id: "blush", label: "Blush Romance" },
  { id: "sage", label: "Garden Sage" },
];

const emptyForm = {
  partnerOne: "", partnerTwo: "", email: "", phone: "", eventDate: "",
  theme: "ivory", title: "", ceremonyName: "", ceremonyAddress: "",
};

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not set" : new Intl.DateTimeFormat("en-ZM", {
    day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lusaka",
  }).format(date);
}

export function EventsManager() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/events", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load events.");
      setEvents(data.events ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadEvents(); }, [loadEvents]);

  const counts = useMemo(() => ({
    total: events.length,
    draft: events.filter((event) => event.status === "draft").length,
    published: events.filter((event) => event.status === "published").length,
  }), [events]);

  async function createEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create event.");
      setForm(emptyForm);
      setShowForm(false);
      setNotice("Wedding event created as a draft. You can publish it when the invitation is ready.");
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create event.");
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id: string, status: EventRecord["status"]) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/events/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update event.");
      setNotice(status === "published" ? "Invitation marked as published." : `Event moved to ${status}.`);
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update event.");
    }
  }

  return (
    <div>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: "All events", value: counts.total },
          { label: "Draft invitations", value: counts.draft },
          { label: "Published", value: counts.published },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#988898]">{item.label}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div><h2 className="text-lg font-semibold">Your events</h2><p className="mt-1 text-sm text-[#988898]">Each event starts with a couple profile and a draft invitation.</p></div>
        <button onClick={() => { setShowForm((value) => !value); setError(""); }} className="rounded-xl bg-[#512653] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#3f1c42]">{showForm ? "Close form" : "+ Create wedding event"}</button>
      </div>

      {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {notice && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

      {showForm && (
        <form onSubmit={createEvent} className="mb-7 rounded-3xl border border-[#eee7ee] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6"><p className="text-xs font-bold tracking-[0.16em] text-[#956d97]">NEW RECORD</p><h3 className="mt-2 text-xl font-semibold">Create a wedding event</h3><p className="mt-1 text-sm text-[#988898]">This creates the couple profile and a draft invitation together.</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">Partner one<input required value={form.partnerOne} onChange={(e) => setForm({ ...form, partnerOne: e.target.value })} placeholder="First partner's name" className="mt-2 w-full rounded-xl border border-[#e8dfe8] px-4 py-3 outline-none focus:border-[#956d97]" /></label>
            <label className="text-sm font-medium">Partner two<input required value={form.partnerTwo} onChange={(e) => setForm({ ...form, partnerTwo: e.target.value })} placeholder="Second partner's name" className="mt-2 w-full rounded-xl border border-[#e8dfe8] px-4 py-3 outline-none focus:border-[#956d97]" /></label>
            <label className="text-sm font-medium">Contact email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="couple@example.com" className="mt-2 w-full rounded-xl border border-[#e8dfe8] px-4 py-3 outline-none focus:border-[#956d97]" /></label>
            <label className="text-sm font-medium">Phone number <span className="font-normal text-[#988898]">(optional)</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+260 ..." className="mt-2 w-full rounded-xl border border-[#e8dfe8] px-4 py-3 outline-none focus:border-[#956d97]" /></label>
            <label className="text-sm font-medium">Wedding date<input required type="datetime-local" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="mt-2 w-full rounded-xl border border-[#e8dfe8] px-4 py-3 outline-none focus:border-[#956d97]" /></label>
            <label className="text-sm font-medium">Invitation design<select value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} className="mt-2 w-full rounded-xl border border-[#e8dfe8] bg-white px-4 py-3 outline-none focus:border-[#956d97]">{themes.map((theme) => <option key={theme.id} value={theme.id}>{theme.label}</option>)}</select></label>
            <label className="text-sm font-medium sm:col-span-2">Event title <span className="font-normal text-[#988898]">(optional)</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. The Wedding Celebration of..." className="mt-2 w-full rounded-xl border border-[#e8dfe8] px-4 py-3 outline-none focus:border-[#956d97]" /></label>
            <label className="text-sm font-medium">Ceremony venue <span className="font-normal text-[#988898]">(optional)</span><input value={form.ceremonyName} onChange={(e) => setForm({ ...form, ceremonyName: e.target.value })} placeholder="Venue name" className="mt-2 w-full rounded-xl border border-[#e8dfe8] px-4 py-3 outline-none focus:border-[#956d97]" /></label>
            <label className="text-sm font-medium">Venue address <span className="font-normal text-[#988898]">(optional)</span><input value={form.ceremonyAddress} onChange={(e) => setForm({ ...form, ceremonyAddress: e.target.value })} placeholder="Town, area or street" className="mt-2 w-full rounded-xl border border-[#e8dfe8] px-4 py-3 outline-none focus:border-[#956d97]" /></label>
          </div>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-[#e8dfe8] px-5 py-3 text-sm font-semibold text-[#765179]">Cancel</button>
            <button disabled={saving} className="rounded-xl bg-[#512653] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Creating..." : "Create draft event"}</button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#eee7ee] bg-white shadow-sm">
        {loading ? <div className="p-10 text-center text-sm text-[#988898]">Loading events…</div> : events.length === 0 ? (
          <div className="px-6 py-14 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5edf5] text-xl text-[#765179]">✦</div><h3 className="mt-4 font-semibold">No wedding events yet</h3><p className="mt-1 text-sm text-[#988898]">Create your first event to start preparing a digital invitation.</p><button onClick={() => setShowForm(true)} className="mt-5 rounded-xl bg-[#512653] px-5 py-3 text-sm font-semibold text-white">Create first event</button></div>
        ) : (
          <div className="divide-y divide-[#f0eaf0]">
            {events.map((event) => (
              <article key={event.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><Link href={`/admin/events/${event.id}`} className="font-semibold text-[#512653] hover:underline">{event.partnerOne} & {event.partnerTwo} <span aria-hidden="true">↗</span></Link><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${event.status === "published" ? "bg-emerald-50 text-emerald-700" : event.status === "archived" ? "bg-slate-100 text-slate-600" : "bg-amber-50 text-amber-700"}`}>{event.status}</span></div>
                  <p className="mt-1 text-sm text-[#988898]">{dateLabel(event.eventDate)} · {themes.find((theme) => theme.id === event.theme)?.label ?? event.theme}</p>
                  <p className="mt-1 truncate text-xs text-[#aa9daa]">{event.contactEmail ?? event.slug}{event.ceremonyName ? ` · ${event.ceremonyName}` : ""}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {event.status === "draft" && <button onClick={() => void updateStatus(event.id, "published")} className="rounded-lg bg-[#512653] px-4 py-2 text-xs font-semibold text-white">Publish</button>}
                  {event.status === "published" && <button onClick={() => void updateStatus(event.id, "draft")} className="rounded-lg border border-[#e8dfe8] px-4 py-2 text-xs font-semibold text-[#765179]">Unpublish</button>}
                  {event.status !== "archived" && <button onClick={() => void updateStatus(event.id, "archived")} className="rounded-lg border border-[#e8dfe8] px-4 py-2 text-xs font-semibold text-[#887a88]">Archive</button>}
                  {event.status === "archived" && <button onClick={() => void updateStatus(event.id, "draft")} className="rounded-lg border border-[#e8dfe8] px-4 py-2 text-xs font-semibold text-[#765179]">Restore</button>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
