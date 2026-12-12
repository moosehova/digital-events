"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EventWorkspaceNav } from "@/components/admin/event-workspace-nav";
import { InviteScreen } from "@/components/invite/invite-screen";
import { themes, type Couple, type Theme } from "@/components/invite/themes";

type ProgrammeItem = { time: string; title: string; description: string };
type GiftDetails = { message?: string; accountName?: string; accountNumber?: string; bankName?: string; mobileMoney?: string };
type EventData = {
  id: string; slug: string; title: string | null; partnerOne: string; partnerTwo: string;
  eventDate: string; theme: string; status: string; ceremonyName: string | null;
  ceremonyAddress: string | null; receptionName: string | null; receptionAddress: string | null;
  email: string; phone: string | null; mapUrl: string | null; story: string | null;
  programme: ProgrammeItem[] | null; giftDetails: GiftDetails | null; musicUrl: string | null;
};

function PreviewFrame({ theme, couple, content }: { theme: Theme; couple: Couple; content: { title: string | null; story: string | null; programme: ProgrammeItem[] | null; giftDetails: GiftDetails | null; musicUrl: string | null; mapUrl: string | null; ceremonyAddress: string | null; receptionAddress: string | null } }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => {
      const next = el.clientWidth / 360;
      setScale(next);
      if (inner.current) setHeight(inner.current.scrollHeight * next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [theme, couple]);
  return <div ref={box} style={{ height }} className="relative w-full overflow-hidden rounded-[28px] bg-white">
    <div ref={inner} className="absolute left-0 top-0 w-[360px] origin-top-left" style={{ transform: `scale(${scale})` }}>
      <InviteScreen t={theme} c={couple} interactive={false} content={content} />
    </div>
  </div>;
}

export function InvitationPreview({ eventId }: { eventId: string }) {
  const [event, setEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load invitation preview.");
      setEvent(data.event as EventData);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load invitation preview."); }
    finally { setLoading(false); }
  }, [eventId]);
  useEffect(() => { void load(); }, [load]);

  async function publishInvitation() {
    if (!event || !window.confirm("Publish this invitation? Anyone with its link will be able to view it and submit an RSVP.")) return;
    setPublishing(true); setPublishError("");
    try {
      const response = await fetch("/api/admin/events/" + eventId + "/publish", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not publish invitation.");
      setEvent((current) => current ? { ...current, status: "published" } : current);
    } catch (e) {
      setPublishError(e instanceof Error ? e.message : "Could not publish invitation.");
    } finally { setPublishing(false); }
  }

  const theme = useMemo(() => themes.find((item) => item.id === event?.theme) ?? themes[0], [event?.theme]);
  const couple: Couple | null = event ? {
    a: event.partnerOne, b: event.partnerTwo, date: event.eventDate, city: "Zambia",
    ceremony: event.ceremonyName || "Ceremony venue", reception: event.receptionName || "Reception venue",
  } : null;

  if (loading) return <main className="min-h-screen bg-[#f7f4f7] p-8 text-center text-sm text-[#887a88]">Loading invitation preview…</main>;
  if (!event || !couple) return <main className="min-h-screen bg-[#f7f4f7] p-8 text-red-700">{error || "Event not found."}</main>;

  const hasProgramme = Array.isArray(event.programme) && event.programme.length > 0;
  const gifts = event.giftDetails ?? {};
  return (
    <main className="min-h-screen bg-[#f7f4f7] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <header className="border-b border-[#eee7ee] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <div><p className="text-sm font-bold tracking-wide">DIGITAL EVENTS</p><p className="text-xs text-[#988898]">Invitation preview</p></div>
        <Link href={`/admin/events/${eventId}/invitation`} className="rounded-xl bg-[#512653] px-4 py-2 text-sm font-semibold text-white">← Edit invitation</Link>
      </div></header>
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <EventWorkspaceNav eventId={eventId} active="preview" />
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold tracking-[0.2em] text-[#956d97]">STEP 03 · REVIEW</p><h1 className="mt-2 text-3xl font-semibold">{event.title || `${event.partnerOne} & ${event.partnerTwo}`}</h1><p className="mt-2 text-sm text-[#887a88]">Review the saved invitation before publishing.</p></div>
          <div className="flex flex-wrap items-center gap-2">
            {event.status === "published" ? <a href={"/i/" + event.slug} target="_blank" rel="noreferrer" className="rounded-xl bg-[#512653] px-4 py-2 text-sm font-semibold text-white">Open public invitation ↗</a> : <button type="button" onClick={publishInvitation} disabled={publishing} className="rounded-xl bg-[#512653] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{publishing ? "Publishing…" : "Publish invitation"}</button>}
            <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">{event.status === "published" ? "Published · Public" : "Draft · Private"}</span>
          </div>
        </div>
        {publishError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{publishError}</p>}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_390px]">
          <section className="rounded-2xl border border-[#eee7ee] bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold tracking-[0.16em] text-[#956d97]">GUEST VIEW</p><p className="mt-1 text-sm font-semibold">{theme.name}</p></div><span className="text-xs text-[#988898]">Scroll to explore</span></div>
            <div className="mx-auto max-w-[390px] overflow-hidden rounded-[34px] border-[8px] border-[#241b25] bg-white p-1 shadow-xl">
              <div className="max-h-[78vh] overflow-y-auto rounded-[26px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"><PreviewFrame theme={theme} couple={couple} content={{ title: event.title, story: event.story, programme: event.programme, giftDetails: event.giftDetails, musicUrl: event.musicUrl, mapUrl: event.mapUrl, ceremonyAddress: event.ceremonyAddress, receptionAddress: event.receptionAddress }} /></div>
            </div>
            <p className="mt-4 text-center text-xs leading-5 text-[#988898]">This is a private design preview. RSVP submissions are disabled and the invitation is not made public by viewing it.</p>
          </section>
          <aside className="space-y-4">
            <section className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
              <h2 className="font-semibold">Saved invitation content</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div><dt className="text-xs text-[#988898]">Couple</dt><dd className="mt-1 font-medium">{event.partnerOne} & {event.partnerTwo}</dd></div>
                <div><dt className="text-xs text-[#988898]">Wedding date</dt><dd className="mt-1 font-medium">{new Intl.DateTimeFormat("en-GB",{dateStyle:"full",timeStyle:"short",timeZone:"Africa/Lusaka"}).format(new Date(event.eventDate))}</dd></div>
                <div><dt className="text-xs text-[#988898]">Ceremony</dt><dd className="mt-1 font-medium">{event.ceremonyName || "Not added"}{event.ceremonyAddress ? ` · ${event.ceremonyAddress}` : ""}</dd></div>
                <div><dt className="text-xs text-[#988898]">Reception</dt><dd className="mt-1 font-medium">{event.receptionName || "Not added"}{event.receptionAddress ? ` · ${event.receptionAddress}` : ""}</dd></div>
                <div><dt className="text-xs text-[#988898]">Programme</dt><dd className="mt-1 font-medium">{hasProgramme ? `${event.programme!.length} item(s) saved` : "Not added"}</dd></div>
                <div><dt className="text-xs text-[#988898]">Gift information</dt><dd className="mt-1 font-medium">{Object.values(gifts).some(Boolean) ? "Added" : "Not added"}</dd></div>
                <div><dt className="text-xs text-[#988898]">Background music</dt><dd className="mt-1 font-medium">{event.musicUrl ? "Audio URL saved" : "Not added"}</dd></div>
              </dl>
              {event.story && <div className="mt-4 border-t border-[#f0eaf0] pt-4"><p className="text-xs text-[#988898]">Couple's story</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{event.story}</p></div>}
              {hasProgramme && <div className="mt-4 border-t border-[#f0eaf0] pt-4"><p className="text-xs text-[#988898]">Programme items</p><ul className="mt-2 space-y-2 text-sm">{event.programme!.map((item,index)=><li key={index}><span className="font-semibold">{item.time || "Time TBC"} · {item.title}</span>{item.description && <p className="text-xs text-[#887a88]">{item.description}</p>}</li>)}</ul></div>}
              {gifts.message && <div className="mt-4 border-t border-[#f0eaf0] pt-4"><p className="text-xs text-[#988898]">Gift message</p><p className="mt-2 text-sm">{gifts.message}</p></div>}
            </section>
            <Link href={`/admin/events/${eventId}/invitation`} className="block rounded-xl bg-[#512653] px-5 py-3 text-center text-sm font-semibold text-white">Make changes</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
