"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type EventData = {
  id: string; slug: string; title: string | null; partnerOne: string; partnerTwo: string;
  eventDate: string; timezone: string; theme: string; status: string;
  ceremonyName: string | null; ceremonyAddress: string | null;
  receptionName: string | null; receptionAddress: string | null;
  mapUrl: string | null; story: string | null; publishedAt: string | null;
  createdAt: string; updatedAt: string; coupleId: string; coupleName: string;
  email: string; phone: string | null; coupleStatus: string; packageTier: string; isAdmin: boolean;
};

const packages = [
  { id: "none", label: "No package (unpaid)" },
  { id: "basic", label: "Basic" }, { id: "standard", label: "Standard" }, { id: "premium", label: "Premium" },
];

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

function displayDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return new Intl.DateTimeFormat("en-ZM", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    timeZone: "Africa/Lusaka",
  }).format(date);
}

function displayTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-ZM", {
    hour: "numeric", minute: "2-digit", timeZone: "Africa/Lusaka",
  }).format(date);
}

const field = "mt-2 w-full rounded-xl border border-[#e8dfe8] bg-white px-4 py-3 text-sm text-[#39203c] outline-none transition placeholder:text-[#b4a6b5] focus:border-[#956d97] focus:ring-2 focus:ring-[#f3eaf3]";
const section = "rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-[0_2px_12px_rgba(45,20,49,0.025)] sm:p-7";
const label = "block text-sm font-semibold text-[#59465b]";

export function EventDetails({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventData | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [packageSaving, setPackageSaving] = useState(false);
  const router = useRouter();

  async function changePackage(nextTier: string) {
    setPackageSaving(true); setError("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packageTier: nextTier }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update the package.");
      setEvent((current) => current ? { ...current, packageTier: nextTier } : current);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update the package."); }
    finally { setPackageSaving(false); }
  }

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
    eventSubmit.preventDefault();
    const submitter = (eventSubmit.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const continueToInvitation = submitter?.value === "continue";
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save changes.");
      if (continueToInvitation) {
        router.push(`/admin/events/${eventId}/invitation`);
        return;
      }
      setNotice("Your event details have been saved.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save changes."); }
    finally { setSaving(false); }
  }

  if (loading) return <main className="min-h-screen bg-[#f8f6f8] p-8 text-center text-sm text-[#887a88]">Loading your event…</main>;
  if (!event) return <main className="min-h-screen bg-[#f8f6f8] p-8"><p className="text-red-700">{error || "Event not found."}</p><Link href="/admin/events" className="mt-4 inline-block text-sm font-semibold text-[#765179]">← Back to events</Link></main>;

  const venueSummary = event.ceremonyName || event.receptionName || "Venue details to be added";

  return (
    <main className="min-h-screen bg-[#f8f6f8] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <div className="mx-auto max-w-6xl px-5 py-7 sm:px-8 sm:py-9">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#956d97]">Your event</p>
            <p className="mt-1 text-sm text-[#988898]">A single place to manage the celebration and its invitation.</p>
          </div>
          <Link href="/admin/events" className="rounded-xl border border-[#e8dfe8] bg-white px-4 py-2.5 text-sm font-semibold text-[#765179] transition hover:bg-[#fbf8fb]">← All events</Link>
        </div>

        <section className="mb-7 overflow-hidden rounded-3xl border border-[#eadfea] bg-white shadow-[0_8px_30px_rgba(45,20,49,0.045)]">
          <div className="bg-gradient-to-r from-[#512653] to-[#68436a] px-6 py-5 text-white sm:px-8 sm:py-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em]">Event overview</span>
                  <span className={`rounded-full px-3 py-1 text-[10px] font-bold capitalize ${event.status === "published" ? "bg-emerald-100 text-emerald-800" : event.status === "archived" ? "bg-white/15 text-white" : "bg-amber-100 text-amber-800"}`}>{event.status}</span>
                </div>
                <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{event.partnerOne} <span className="font-normal text-white/65">&</span> {event.partnerTwo}</h1>
                <p className="mt-1.5 text-sm text-white/75">{displayDate(event.eventDate)}{displayTime(event.eventDate) ? ` · ${displayTime(event.eventDate)}` : ""}</p>
              </div>
              <Link href={`/admin/events/${eventId}/invitation`} className="inline-flex shrink-0 items-center rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#512653] shadow-sm transition hover:bg-[#f8f1f8]">Edit invitation <span className="ml-2" aria-hidden="true">→</span></Link>
            </div>
          </div>
          <div className="grid gap-0 divide-y divide-[#f0eaf0] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-6 py-4 sm:px-7"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#a08fa1]">Wedding date</p><p className="mt-1.5 text-sm font-semibold text-[#39203c]">{displayDate(event.eventDate)}</p></div>
            <div className="px-6 py-4 sm:px-7"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#a08fa1]">Celebration venue</p><p className="mt-1.5 text-sm font-semibold text-[#39203c]">{venueSummary}</p></div>
            <div className="px-6 py-4 sm:px-7"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#a08fa1]">Invitation link</p><p className="mt-1.5 truncate text-sm font-semibold text-[#765179]">{event.slug}</p></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0eaf0] px-6 py-4 sm:px-7">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#a08fa1]">Package</p><p className="mt-1 text-xs text-[#988898]">{event.isAdmin ? "Premium unlocks QR check-in at the venue." : "Contact Digital Events to change your package."}</p></div>
            {event.isAdmin ? (
              <select disabled={packageSaving} value={event.packageTier} onChange={(e) => changePackage(e.target.value)} className="rounded-xl border border-[#e8dfe8] bg-white px-3 py-2 text-sm font-semibold text-[#39203c] outline-none focus:border-[#956d97] disabled:opacity-60">
                {packages.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            ) : (
              <span className="rounded-xl border border-[#e8dfe8] bg-[#faf6fa] px-3 py-2 text-sm font-semibold capitalize text-[#39203c]">{event.packageTier === "none" ? "No package" : event.packageTier}</span>
            )}
          </div>
        </section>

        <div className="mb-5 flex items-end justify-between gap-3">
          <div><h2 className="text-xl font-semibold tracking-tight">Event details</h2><p className="mt-1 text-sm text-[#988898]">Keep the essential information accurate. You can refine the invitation design separately.</p></div>
        </div>
        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {notice && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

        <form id="event-details-form" onSubmit={save} className="space-y-5">
          <section className={section}>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4edf4] text-lg">♡</span>
              <div><h3 className="font-semibold">The couple</h3><p className="mt-1 text-sm text-[#988898]">Names and the best way to reach them.</p></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={label}>Partner one<input required className={field} value={form.partnerOne ?? ""} onChange={(e) => update("partnerOne", e.target.value)} /></label>
              <label className={label}>Partner two<input required className={field} value={form.partnerTwo ?? ""} onChange={(e) => update("partnerTwo", e.target.value)} /></label>
              <label className={label}>Contact email<input required type="email" className={field} value={form.email ?? ""} onChange={(e) => update("email", e.target.value)} /></label>
              <label className={label}>Phone number<input className={field} value={form.phone ?? ""} onChange={(e) => update("phone", e.target.value)} placeholder="+260…" /></label>
            </div>
          </section>

          <section className={section}>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4edf4] text-lg">◷</span>
              <div><h3 className="font-semibold">Date & celebration</h3><p className="mt-1 text-sm text-[#988898]">When the celebration takes place and how the invitation is titled.</p></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={label}>Wedding date and time<input required type="datetime-local" className={field} value={form.eventDate ?? ""} onChange={(e) => update("eventDate", e.target.value)} /></label>
              <label className={label}>Invitation theme<select className={field} value={form.theme ?? "ivory"} onChange={(e) => update("theme", e.target.value)}>{themes.map((theme) => <option key={theme.id} value={theme.id}>{theme.label}</option>)}</select></label>
              <label className={`${label} sm:col-span-2`}>Event title<input className={field} value={form.title ?? ""} onChange={(e) => update("title", e.target.value)} placeholder="The wedding celebration of…" /></label>
            </div>
          </section>

          <section className={section}>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4edf4] text-lg">⌖</span>
              <div><h3 className="font-semibold">Places & directions</h3><p className="mt-1 text-sm text-[#988898]">Add ceremony and reception details so guests know where to go.</p></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={label}>Ceremony venue<input className={field} value={form.ceremonyName ?? ""} onChange={(e) => update("ceremonyName", e.target.value)} placeholder="Venue name" /></label>
              <label className={label}>Ceremony address<input className={field} value={form.ceremonyAddress ?? ""} onChange={(e) => update("ceremonyAddress", e.target.value)} placeholder="Street, area, town" /></label>
              <label className={label}>Reception venue<input className={field} value={form.receptionName ?? ""} onChange={(e) => update("receptionName", e.target.value)} placeholder="Venue name" /></label>
              <label className={label}>Reception address<input className={field} value={form.receptionAddress ?? ""} onChange={(e) => update("receptionAddress", e.target.value)} placeholder="Street, area, town" /></label>
              <label className={`${label} sm:col-span-2`}>Google Maps link<input type="url" className={field} value={form.mapUrl ?? ""} onChange={(e) => update("mapUrl", e.target.value)} placeholder="https://maps.google.com/…" /></label>
            </div>
          </section>

          <section className={section}>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4edf4] text-lg">✎</span>
              <div><h3 className="font-semibold">Their story</h3><p className="mt-1 text-sm text-[#988898]">A personal note that gives the invitation its warmth.</p></div>
            </div>
            <label className={label}>Couple's story<textarea rows={5} className={field} value={form.story ?? ""} onChange={(e) => update("story", e.target.value)} placeholder="Share a little about their journey together…" /></label>
          </section>

          <div className="sticky bottom-2 z-10 flex flex-col gap-2 rounded-xl border border-[#eadfea] bg-white/95 px-3 py-2 shadow-[0_8px_24px_rgba(45,20,49,0.10)] backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-2">
            <p className="px-1 text-xs text-[#988898]">Save here, or save and continue to the next step.</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="submit" name="intent" value="save" disabled={saving} className="rounded-lg border border-[#e8dfe8] bg-white px-4 py-2.5 text-sm font-semibold text-[#765179] transition hover:bg-[#fbf8fb] disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving…" : "Save changes"}</button>
              <button type="submit" name="intent" value="continue" disabled={saving} className="rounded-lg bg-[#512653] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3f1c42] disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving…" : "Save & continue →"}</button>
            </div>
          </div>
        </form>
        <p className="mt-5 text-center text-[11px] text-[#b0a3b1]">Created {new Date(event.createdAt).toLocaleDateString("en-ZM")} · Last updated {new Date(event.updatedAt).toLocaleDateString("en-ZM")}</p>
      </div>
    </main>
  );
}
