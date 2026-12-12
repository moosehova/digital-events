"use client";

import Link from "next/link";
import { EventWorkspaceNav } from "@/components/admin/event-workspace-nav";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InviteScreen } from "@/components/invite/invite-screen";
import { themes, type Couple, type Theme } from "@/components/invite/themes";

// Scales the 360px-wide invitation to fit its box's actual width, and keeps it
// manually scrollable (not an auto-playing loop) so the full design can be checked.
function ScaledPreview({ t, c, content }: { t: Theme; c: Couple; content: { title: string; story: string; programme: ProgrammeItem[]; giftDetails: GiftDetails; musicUrl: string; mapUrl: string; ceremonyAddress: string; receptionAddress: string } }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => {
      const s = el.clientWidth / 360;
      setScale(s);
      if (inner.current) setHeight(inner.current.scrollHeight * s);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [t, c]);
  return (
    <div ref={box} style={{ height }} className="relative w-full overflow-hidden">
      <div ref={inner} className="absolute left-0 top-0 w-[360px] origin-top-left" style={{ transform: `scale(${scale})` }}>
        <InviteScreen t={t} c={c} interactive={false} content={content} />
      </div>
    </div>
  );
}

type ProgrammeItem = { time: string; title: string; description: string };
type GiftDetails = { message?: string; accountName?: string; accountNumber?: string; bankName?: string; mobileMoney?: string };
type EventData = {
  id: string; slug: string; title: string | null; partnerOne: string; partnerTwo: string;
  eventDate: string; theme: string; status: string; ceremonyName: string | null;
  ceremonyAddress: string | null; receptionName: string | null; receptionAddress: string | null; email: string; phone: string | null;
  mapUrl: string | null; story: string | null; programme: ProgrammeItem[] | null;
  giftDetails: GiftDetails | null; musicUrl: string | null;
};

const input = "mt-2 w-full rounded-xl border border-[#e8dfe8] bg-white px-4 py-3 text-sm outline-none focus:border-[#956d97] focus:ring-2 focus:ring-[#f3eaf3]";
const blankProgramme: ProgrammeItem = { time: "", title: "", description: "" };

function dateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lusaka", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const get = (key: string) => parts.find((part) => part.type === key)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

export function InvitationEditor({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventData | null>(null);
  const [form, setForm] = useState({ title: "", story: "", musicUrl: "", ceremonyName: "", ceremonyAddress: "", receptionName: "", receptionAddress: "", mapUrl: "", eventDate: "", theme: "ivory" });
  const [programme, setProgramme] = useState<ProgrammeItem[]>([]);
  const [gifts, setGifts] = useState<GiftDetails>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load invitation.");
      const item = data.event as EventData;
      setEvent(item);
      setForm({
        title: item.title ?? "", story: item.story ?? "", musicUrl: item.musicUrl ?? "",
        ceremonyName: item.ceremonyName ?? "", ceremonyAddress: item.ceremonyAddress ?? "",
        receptionName: item.receptionName ?? "", receptionAddress: item.receptionAddress ?? "",
        mapUrl: item.mapUrl ?? "", eventDate: dateTime(item.eventDate), theme: item.theme,
      });
      setProgramme(Array.isArray(item.programme) ? item.programme : []);
      setGifts(item.giftDetails ?? {});
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load invitation."); }
    finally { setLoading(false); }
  }, [eventId]);

  useEffect(() => { void load(); }, [load]);

  const selectedTheme = useMemo(() => themes.find((theme) => theme.id === form.theme) ?? themes[0], [form.theme]);
  const couple: Couple | null = event ? {
    a: event.partnerOne, b: event.partnerTwo, date: form.eventDate ? new Date(form.eventDate).toISOString() : event.eventDate,
    city: "Zambia", ceremony: form.ceremonyName || "Ceremony venue", reception: form.receptionName || "Reception venue",
  } : null;

  function setField(key: keyof typeof form, value: string) { setForm((old) => ({ ...old, [key]: value })); }
  function setGift(key: keyof GiftDetails, value: string) { setGifts((old) => ({ ...old, [key]: value })); }
  function updateProgramme(index: number, key: keyof ProgrammeItem, value: string) {
    setProgramme((old) => old.map((item, i) => i === index ? { ...item, [key]: value } : item));
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerOne: event?.partnerOne, partnerTwo: event?.partnerTwo,
          email: event?.email, phone: event?.phone,
          ...form, programme: programme.filter((item) => item.title.trim()),
          giftDetails: gifts,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save invitation.");
      setNotice("Invitation content saved. It remains a draft and is not public.");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save invitation."); }
    finally { setSaving(false); }
  }

  if (loading) return <main className="min-h-screen bg-[#f7f4f7] p-8 text-center text-sm text-[#887a88]">Loading invitation editor…</main>;
  if (!event || !couple) return <main className="min-h-screen bg-[#f7f4f7] p-8"><p className="text-red-700">{error || "Event not found."}</p><Link href="/admin/events" className="mt-4 inline-block text-sm text-[#765179]">← Back to events</Link></main>;

  return (
    <main className="min-h-screen bg-[#f7f4f7] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <header className="border-b border-[#eee7ee] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <div><p className="text-sm font-bold tracking-wide">DIGITAL EVENTS</p><p className="text-xs text-[#988898]">Invitation editor</p></div>
        <Link href={`/admin/events/${eventId}`} className="rounded-xl border border-[#eadfea] px-4 py-2 text-sm font-semibold text-[#765179]">← Event details</Link>
      </div></header>
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <EventWorkspaceNav eventId={eventId} active="invitation" />
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold tracking-[0.2em] text-[#956d97]">INVITATION STUDIO · DRAFT</p><h1 className="mt-2 text-3xl font-semibold">Create their invitation</h1><p className="mt-2 text-sm text-[#887a88]">{event.partnerOne} & {event.partnerTwo}</p></div>
          <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">Not published</span>
        </div>
        {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {notice && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
          <form onSubmit={save} className="space-y-5">
            <section className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-semibold">Invitation wording</h2><p className="mt-1 text-sm text-[#988898]">The names and wedding date are pulled from the event record.</p>
              <label className="mt-5 block text-sm font-medium">Main heading<input className={input} value={form.title} onChange={(e) => setField("title", e.target.value)} placeholder={`The wedding of ${event.partnerOne} & ${event.partnerTwo}`} /></label>
              <label className="mt-4 block text-sm font-medium">Their story<textarea rows={5} className={input} value={form.story} onChange={(e) => setField("story", e.target.value)} placeholder="Tell guests a little about their journey together…" /></label>
            </section>
            <section className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-semibold">Choose a design</h2><p className="mt-1 text-sm text-[#988898]">Switch between the six existing invitation themes.</p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{themes.map((theme) => <button type="button" key={theme.id} onClick={() => setField("theme", theme.id)} className={`rounded-xl border p-3 text-left transition ${form.theme === theme.id ? "border-[#512653] ring-2 ring-[#eadfea]" : "border-[#eee7ee]"}`}><div className="mb-3 flex h-12 overflow-hidden rounded-lg">{theme.swatches.map((swatch) => <span key={swatch} className="flex-1" style={{ background: swatch }} />)}</div><p className="text-sm font-semibold">{theme.name}</p><p className="mt-1 text-xs text-[#988898]">{theme.tagline}</p></button>)}</div>
            </section>
            <section className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-semibold">Programme of the day</h2><p className="mt-1 text-sm text-[#988898]">Add the key moments guests should know about.</p>
              <div className="mt-4 space-y-3">{programme.map((item, index) => <div key={index} className="rounded-xl border border-[#eee7ee] p-4"><div className="grid gap-3 sm:grid-cols-[130px_1fr]"><label className="text-xs font-semibold text-[#887a88]">Time<input className={input} value={item.time} onChange={(e) => updateProgramme(index, "time", e.target.value)} placeholder="10:00" /></label><label className="text-xs font-semibold text-[#887a88]">Activity<input className={input} value={item.title} onChange={(e) => updateProgramme(index, "title", e.target.value)} placeholder="Wedding ceremony" /></label></div><label className="mt-3 block text-xs font-semibold text-[#887a88]">Details<input className={input} value={item.description} onChange={(e) => updateProgramme(index, "description", e.target.value)} placeholder="Optional note for guests" /></label><button type="button" onClick={() => setProgramme((old) => old.filter((_, i) => i !== index))} className="mt-3 text-xs font-semibold text-red-600">Remove item</button></div>)}</div>
              <button type="button" onClick={() => setProgramme((old) => [...old, { ...blankProgramme }])} className="mt-4 rounded-xl border border-[#e8dfe8] px-4 py-2.5 text-sm font-semibold text-[#765179]">+ Add programme item</button>
            </section>
            <section className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-semibold">Venues and directions</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">Ceremony venue<input className={input} value={form.ceremonyName} onChange={(e) => setField("ceremonyName", e.target.value)} /></label>
                <label className="text-sm font-medium">Ceremony address<input className={input} value={form.ceremonyAddress} onChange={(e) => setField("ceremonyAddress", e.target.value)} /></label>
                <label className="text-sm font-medium">Reception venue<input className={input} value={form.receptionName} onChange={(e) => setField("receptionName", e.target.value)} /></label>
                <label className="text-sm font-medium">Reception address<input className={input} value={form.receptionAddress} onChange={(e) => setField("receptionAddress", e.target.value)} /></label>
                <label className="text-sm font-medium sm:col-span-2">Map link<input type="url" className={input} value={form.mapUrl} onChange={(e) => setField("mapUrl", e.target.value)} placeholder="https://maps.google.com/…" /></label>
              </div>
            </section>
            <section className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-semibold">Gift information</h2><p className="mt-1 text-sm text-[#988898]">Optional details for guests who ask how to send a gift.</p>
              <label className="mt-4 block text-sm font-medium">Gift message<textarea rows={2} className={input} value={gifts.message ?? ""} onChange={(e) => setGift("message", e.target.value)} placeholder="Your presence is our greatest gift…" /></label>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">Account name<input className={input} value={gifts.accountName ?? ""} onChange={(e) => setGift("accountName", e.target.value)} /></label>
                <label className="text-sm font-medium">Bank name<input className={input} value={gifts.bankName ?? ""} onChange={(e) => setGift("bankName", e.target.value)} /></label>
                <label className="text-sm font-medium">Account number<input className={input} value={gifts.accountNumber ?? ""} onChange={(e) => setGift("accountNumber", e.target.value)} /></label>
                <label className="text-sm font-medium">Mobile money details<input className={input} value={gifts.mobileMoney ?? ""} onChange={(e) => setGift("mobileMoney", e.target.value)} /></label>
              </div>
            </section>
            <section className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-semibold">Music</h2><label className="mt-3 block text-sm font-medium">Audio URL<input type="url" className={input} value={form.musicUrl} onChange={(e) => setField("musicUrl", e.target.value)} placeholder="https://… (optional)" /></label><p className="mt-2 text-xs text-[#988898]">Use a direct audio file URL you have permission to use. Music playback will be connected in the guest invitation experience.</p>
            </section>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-end"><Link href={`/admin/events/${eventId}`} className="rounded-xl border border-[#e8dfe8] px-5 py-3 text-center text-sm font-semibold text-[#765179]">Back to event</Link><Link href={`/admin/events/${eventId}/preview`} className="rounded-xl border border-[#e8dfe8] px-5 py-3 text-center text-sm font-semibold text-[#765179]">Preview saved version</Link><button disabled={saving} className="rounded-xl bg-[#512653] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : "Save invitation draft"}</button></div>
          </form>
          <aside id="live-preview" className="xl:sticky xl:top-5 scroll-mt-6">
            <div className="mb-3 flex items-center justify-between"><div><p className="text-xs font-bold tracking-[0.16em] text-[#956d97]">LIVE PREVIEW</p><p className="mt-1 text-sm font-semibold">{selectedTheme.name}</p></div><button type="button" onClick={() => setPreview((v) => !v)} className="rounded-lg border border-[#e8dfe8] bg-white px-3 py-2 text-xs font-semibold text-[#765179]">{preview ? "Hide preview" : "Show preview"}</button></div>
            {preview && <div className="mx-auto max-h-[720px] max-w-[390px] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[34px] border-[8px] border-[#241b25] bg-white shadow-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"><ScaledPreview t={selectedTheme} c={couple} content={{ title: form.title, story: form.story, programme, giftDetails: gifts, musicUrl: form.musicUrl, mapUrl: form.mapUrl, ceremonyAddress: form.ceremonyAddress, receptionAddress: form.receptionAddress }} /></div>}
            <p className="mt-3 text-center text-xs leading-5 text-[#988898]">Preview uses the existing invitation design. RSVP is disabled here. Save keeps this invitation private as a draft.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}
