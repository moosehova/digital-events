"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { asset } from "@/lib/asset";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Check, Clock, Gift, Heart, MapPin, Minus, Plus } from "lucide-react";
import { Decor } from "./decor";
import type { Couple, Theme } from "./themes";
import { useCountdown } from "./use-countdown";

gsap.registerPlugin(ScrollTrigger, SplitText);

// Keyframes shared by every invitation screen.
export const INVITE_CSS = `
@keyframes inv-tw{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.5);opacity:.4}}
@keyframes inv-petal{0%{transform:translate(var(--x),-30px) rotate(0);opacity:0}10%{opacity:.8}100%{transform:translate(calc(var(--x) + 60px),660px) rotate(320deg);opacity:0}}
@keyframes inv-sheen{0%{background-position:120% 0}100%{background-position:-120% 0}}
@keyframes inv-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes inv-pop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}
.inv-tw{animation:inv-tw 3.2s ease-in-out infinite}
.inv-petal{animation:inv-petal 12s linear infinite}
.inv-sheen{animation:inv-sheen 7s ease-in-out infinite}
@keyframes inv-foil{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes inv-flip{from{transform:translateY(-35%) rotateX(85deg);opacity:0}to{transform:none;opacity:1}}
@keyframes inv-dust{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-160px);opacity:0}}
@keyframes inv-rays{0%{transform:rotate(-7deg)}100%{transform:rotate(7deg)}}
@keyframes inv-sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes inv-spin{to{transform:rotate(360deg)}}
@keyframes inv-draw{from{stroke-dashoffset:220}to{stroke-dashoffset:0}}
@keyframes inv-glow{0%,100%{opacity:.35}50%{opacity:.8}}
.inv-foil{background-size:200% 100%!important;animation:inv-foil 6s linear infinite}
.inv-flip{display:inline-block;animation:inv-flip .5s cubic-bezier(.2,.8,.2,1)}
.inv-dust{animation:inv-dust 7s linear infinite}
.inv-rays{animation:inv-rays 9s ease-in-out infinite alternate;transform-origin:50% -10%}
.inv-sway{animation:inv-sway 5s ease-in-out infinite}
.inv-spin{animation:inv-spin 40s linear infinite}
.inv-draw{stroke-dasharray:220;animation:inv-draw 2.6s ease both}
.inv-glow{animation:inv-glow 4s ease-in-out infinite}
.inv.static .inv-draw{animation:none}
@media (prefers-reduced-motion:reduce){.inv *{animation:none!important}}
`;

const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lusaka", ...o }).format(new Date(iso));

function Heading({ t, children, className = "" }: { t: Theme; children: ReactNode; className?: string }) {
  return (
    <h3
      className={`inv-h text-center leading-none ${className}`}
      style={{ fontFamily: t.script ? "'Cormorant Garamond',Georgia,serif" : t.display, fontStyle: t.italic || t.script ? "italic" : "normal", textTransform: t.caps ? "uppercase" : undefined, letterSpacing: t.caps ? ".12em" : undefined, fontSize: t.caps ? 20 : 30, fontWeight: t.caps ? 600 : 500 }}
    >
      {children}
    </h3>
  );
}

function Rule() {
  return (
    <div className="mx-auto my-5 flex w-40 items-center gap-2 text-[var(--ac)]">
      <span className="h-px flex-1 bg-[var(--ln)]" /><Heart className="h-3 w-3" fill="currentColor" strokeWidth={0} /><span className="h-px flex-1 bg-[var(--ln)]" />
    </div>
  );
}

const Kicker = ({ children }: { children: ReactNode }) => (
  <p className="text-center text-[9.5px] font-semibold uppercase tracking-[0.32em] text-[var(--mu)]">{children}</p>
);

function Rsvp({ t, c, interactive, invitationSlug, invitationCode, invitedGuestName, maxGuests = 1, allowPriceSelection = false, pricingOptions = [], checkinToken }: { t: Theme; c: Couple; interactive: boolean; invitationSlug?: string; invitationCode?: string; invitedGuestName?: string; maxGuests?: number; allowPriceSelection?: boolean; pricingOptions?: { id: string; name: string; amountZmw: string }[]; checkinToken?: string }) {
  const [ans, setAns] = useState<"yes" | "no" | null>(null);
  const [name, setName] = useState(invitedGuestName ?? "");
  const [guests, setGuests] = useState(1);
  const [selectedPriceId, setSelectedPriceId] = useState("");
  const [err, setErr] = useState(false);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [checkinQr, setCheckinQr] = useState("");
  useEffect(() => {
    if (!done || ans !== "yes" || !invitationSlug || !checkinToken) { setCheckinQr(""); return; }
    let cancelled = false;
    void import("qrcode").then(({ default: QRCode }) => QRCode.toDataURL(`${invitationSlug}:${checkinToken}`, { width: 220, margin: 1 })).then((url) => { if (!cancelled) setCheckinQr(url); }).catch(() => {});
    return () => { cancelled = true; };
  }, [done, ans, invitationSlug, checkinToken]);
  const replyBy = fmt(new Date(new Date(c.date).getTime() - 30 * 864e5).toISOString(), { day: "numeric", month: "long", year: "numeric" });
  const btn = "flex-1 rounded-full py-3 text-[12px] font-semibold transition";

  if (done)
    return (
      <div className="py-6 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--ac)] text-[var(--on)] [animation:inv-pop_.6s_ease_both]"><Check className="h-7 w-7" strokeWidth={2.5} /></span>
        <p className="mt-4 text-[22px] leading-tight" style={{ fontFamily: t.script ? "'Cormorant Garamond',Georgia,serif" : t.display, fontStyle: "italic" }}>
          {ans === "yes" ? `Thank you, ${name.split(" ")[0]}!` : `Thank you, ${name.split(" ")[0]}.`}
        </p>
        <p className="mx-auto mt-2 max-w-[240px] text-[12.5px] leading-relaxed text-[var(--mu)]">
          {ans === "yes" ? `We can't wait to celebrate with you${guests > 1 ? ` and your ${guests - 1 === 1 ? "guest" : `${guests - 1} guests`}` : ""}.` : "You'll be missed. Thank you for letting us know."}
        </p>
        {checkinQr && (
          <div className="mx-auto mt-5 w-fit rounded-2xl bg-[var(--pn)] p-4 ring-1 ring-[var(--ln)]">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--mu)]">Your check-in pass</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={checkinQr} alt="Your check-in QR code" width={160} height={160} className="mx-auto rounded-xl" />
            <p className="mt-2 max-w-[160px] text-[10.5px] leading-relaxed text-[var(--mu)]">Show this at the door on the day.</p>
          </div>
        )}
        <button type="button" onClick={() => setDone(false)} className="mt-4 text-[11px] font-semibold text-[var(--ac)] underline underline-offset-4">Change my reply</button>
        {!invitationSlug && <p className="mt-3 text-[10px] text-[var(--mu)]">Preview only: replies aren&apos;t sent.</p>}
      </div>
    );

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!interactive) return;
        if (!ans || (invitationSlug && !invitationCode) || (!invitationSlug && !name.trim()) || (allowPriceSelection && ans === "yes" && !selectedPriceId)) { setErr(true); return; }
        setErr(false);
        if (invitationSlug) {
          setSending(true);
          try {
            const response = await fetch("/api/public/invitations/" + encodeURIComponent(invitationSlug) + "/rsvp", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ invitationCode, response: ans === "yes" ? "accepted" : "declined", guestCount: ans === "no" ? 0 : guests, pricingOptionId: ans === "no" ? null : selectedPriceId }),
            });
            if (!response.ok) throw new Error("RSVP failed");
            setDone(true);
          } catch { setErr(true); }
          finally { setSending(false); }
        } else { setDone(true); }
      }}
      className="space-y-3"
    >
      <p className="text-center text-[12px] text-[var(--mu)]">Kindly reply by {replyBy}</p>
      <div className="flex gap-2">
        <button type="button" tabIndex={interactive ? 0 : -1} onClick={() => setAns("yes")} className={`${btn} ${ans === "yes" ? "bg-[var(--ac)] text-[var(--on)]" : "bg-[var(--pn)] ring-1 ring-[var(--ln)]"}`}>Joyfully accept</button>
        <button type="button" tabIndex={interactive ? 0 : -1} onClick={() => setAns("no")} className={`${btn} ${ans === "no" ? "bg-[var(--ac)] text-[var(--on)]" : "bg-[var(--pn)] ring-1 ring-[var(--ln)]"}`}>Regretfully decline</button>
      </div>
      {invitationSlug ? (
        invitationCode ? <div className="rounded-2xl bg-[var(--pn)] px-4 py-3 text-center text-[13px] ring-1 ring-[var(--ln)]">Invited guest: <strong>{invitedGuestName}</strong></div>
          : <p className="rounded-2xl bg-[var(--pn)] px-4 py-3 text-center text-[12px] leading-relaxed text-[var(--mu)] ring-1 ring-[var(--ln)]">This is a general invitation preview. Please use the personal invitation link sent to you to submit your RSVP.</p>
      ) : (
        <input tabIndex={interactive ? 0 : -1} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" aria-label="Your full name" className="h-12 w-full rounded-2xl bg-[var(--pn)] px-4 text-[16px] outline-none ring-1 ring-[var(--ln)] placeholder:text-[var(--mu)] focus:ring-2 focus:ring-[var(--ac)]" />
      )}
      {allowPriceSelection && ans !== "no" && (!invitationSlug || invitationCode) && (
        <label className="block text-left text-[12px] font-medium">
          Select your attendance option
          <select value={selectedPriceId} onChange={(e) => setSelectedPriceId(e.target.value)} className="mt-2 h-12 w-full rounded-2xl bg-[var(--pn)] px-4 text-[14px] outline-none ring-1 ring-[var(--ln)] focus:ring-2 focus:ring-[var(--ac)]">
            <option value="">Choose an option</option>
            {pricingOptions.map((option) => <option key={option.id} value={option.id}>{option.name} · K{Number(option.amountZmw).toLocaleString("en-ZM", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</option>)}
          </select>
        </label>
      )}
      {ans !== "no" && (!invitationSlug || invitationCode) && (
        <div className="flex h-12 items-center justify-between rounded-2xl bg-[var(--pn)] px-4 ring-1 ring-[var(--ln)]">
          <span className="text-[13px]">Number of guests</span>
          <span className="flex items-center gap-3">
            <button type="button" tabIndex={interactive ? 0 : -1} aria-label="Fewer guests" onClick={() => setGuests((g) => Math.max(1, g - 1))} className="grid h-8 w-8 place-items-center rounded-full ring-1 ring-[var(--ln)]"><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-4 text-center text-[15px] font-semibold tabular-nums">{guests}</span>
            <button type="button" tabIndex={interactive ? 0 : -1} aria-label="More guests" onClick={() => setGuests((g) => Math.min(invitationSlug ? maxGuests : 6, g + 1))} className="grid h-8 w-8 place-items-center rounded-full ring-1 ring-[var(--ln)]"><Plus className="h-3.5 w-3.5" /></button>
          </span>
        </div>
      )}
      {err && <p className="text-center text-[11.5px] text-[var(--ac)]">{invitationSlug && !invitationCode ? "Please open your personal invitation link to reply." : "Please choose a reply and complete the required details."}</p>}
      <button type="submit" disabled={!!invitationSlug && !invitationCode || sending} tabIndex={interactive ? 0 : -1} className="h-12 w-full rounded-full bg-[var(--ac)] text-[13px] font-semibold tracking-wide text-[var(--on)] shadow-[0_10px_24px_-12px_var(--ac)] disabled:opacity-40">{sending ? "Sending..." : "Send my reply"}</button>
    </form>
  );
}

type ProgrammeItem = { time: string; title: string; description?: string };
type GiftDetails = { message?: string; accountName?: string; accountNumber?: string; bankName?: string; mobileMoney?: string };
type InvitationContent = { title?: string | null; story?: string | null; programme?: ProgrammeItem[] | null; giftDetails?: GiftDetails | null; musicUrl?: string | null; mapUrl?: string | null; ceremonyAddress?: string | null; receptionAddress?: string | null };

export function InviteScreen({ t, c, interactive = false, photo, content, invitationSlug, invitationCode, invitedGuestName, maxGuests, allowPriceSelection, pricingOptions, checkinToken }: { t: Theme; c: Couple; interactive?: boolean; photo?: string; content?: InvitationContent; invitationSlug?: string; invitationCode?: string; invitedGuestName?: string; maxGuests?: number; allowPriceSelection?: boolean; pricingOptions?: { id: string; name: string; amountZmw: string }[]; checkinToken?: string }) {
  const src = photo ?? asset(c.photo ?? "/couple.webp");
  const root = useRef<HTMLDivElement>(null);
  const left = useCountdown(c.date);

  // Entrance and scroll animations (full invitation only; thumbnails stay still).
  useLayoutEffect(() => {
    const el = root.current;
    if (!interactive || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scroller = el.closest("[data-scroller]") ?? undefined;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const split = SplitText.create(q(".inv-names .nm"), { type: "chars" });
      if (t.foil) split.chars.forEach((ch) => Object.assign((ch as HTMLElement).style, { backgroundImage: t.foil, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }));
      gsap.timeline({ delay: 0.25, onComplete: () => split.revert() })
        .from(q(".inv-kicker"), { opacity: 0, y: 14, duration: 0.7, ease: "power2.out" })
        .from(split.chars, { yPercent: 115, opacity: 0, rotateX: -90, stagger: 0.035, duration: 0.85, ease: "back.out(1.7)" }, "-=0.35")
        .from(q(".inv-amp"), { scale: 0, rotation: -120, opacity: 0, duration: 0.7, ease: "back.out(2.2)", clearProps: "transform" }, "-=0.7")
        .from(q(".inv-sub"), { opacity: 0, letterSpacing: "0.6em", duration: 0.9, ease: "power2.out" }, "-=0.4")
        .from(q(".inv-back"), { scale: 0.5, opacity: 0, duration: 1.1, ease: "power3.out" }, "-=0.6")
        .from(q(".inv-photo"), { y: 100, opacity: 0, duration: 1.2, ease: "power3.out" }, "<0.1");
      gsap.to(q(".inv-photo"), { yPercent: 14, ease: "none", scrollTrigger: { trigger: q(".inv-hero")[0], scroller, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(q(".inv-heroname"), { yPercent: -30, opacity: 0.2, ease: "none", scrollTrigger: { trigger: q(".inv-hero")[0], scroller, start: "top top", end: "bottom top", scrub: true } });
      q("[data-r]").forEach((s) => gsap.from(s, { y: 46, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: s, scroller, start: "top 90%" } }));
      q(".inv-h").forEach((h) => {
        const w = SplitText.create(h, { type: "words" });
        gsap.from(w.words, { yPercent: 100, opacity: 0, stagger: 0.08, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: h, scroller, start: "top 88%" } });
      });
      gsap.from(q(".inv-cd > div"), { rotateX: -90, opacity: 0, stagger: 0.1, duration: 0.9, ease: "back.out(1.6)", transformPerspective: 400, scrollTrigger: { trigger: q(".inv-cd")[0], scroller, start: "top 92%" } });
      gsap.from(q(".inv-venue"), { x: (i) => (i % 2 ? 60 : -60), opacity: 0, stagger: 0.15, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: q(".inv-venue")[0], scroller, start: "top 90%" } });
      gsap.from(q(".inv-line"), { scaleY: 0, transformOrigin: "top", ease: "none", scrollTrigger: { trigger: q(".inv-tl")[0], scroller, start: "top 80%", end: "bottom 55%", scrub: true } });
      gsap.from(q(".inv-tl li"), { x: -24, opacity: 0, stagger: 0.12, duration: 0.6, ease: "power2.out", scrollTrigger: { trigger: q(".inv-tl")[0], scroller, start: "top 82%" } });
      gsap.from(q(".inv-sw"), { scale: 0, stagger: 0.1, duration: 0.6, ease: "back.out(2.5)", scrollTrigger: { trigger: q(".inv-sw")[0], scroller, start: "top 92%" } });
    }, el);
    return () => ctx.revert();
  }, [interactive, t.foil]);

  const vars = { "--tx": t.text, "--mu": t.muted, "--ac": t.accent, "--on": t.onAccent, "--pn": t.panel, "--ln": t.line, background: t.bg, color: t.text } as CSSProperties;
  const nameStyle: CSSProperties = {
    fontFamily: t.display, fontStyle: t.italic ? "italic" : "normal", fontWeight: t.script ? 400 : t.caps ? 600 : 500,
    fontSize: t.script ? 62 : t.caps ? 34 : 50, letterSpacing: t.caps ? ".08em" : "-.01em", textTransform: t.caps ? "uppercase" : undefined,
    ...(t.foil ? { backgroundImage: t.foil, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : { color: t.text }),
  };
  const time = fmt(c.date, { hour: "2-digit", minute: "2-digit", hour12: false });
  const sec = "relative px-7 py-10";
  const card = "rounded-3xl bg-[var(--pn)] p-5 ring-1 ring-[var(--ln)]";
  const timeline = (content?.programme ?? []).filter((item) => item.title?.trim());
  const gifts = content?.giftDetails ?? {};
  const hasGifts = Object.values(gifts).some((value) => typeof value === "string" && value.trim());
  const mapFor = (venue: string, address?: string | null) => content?.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([venue, address, c.city, "Zambia"].filter(Boolean).join(", "))}`;

  return (
    <div ref={root} className={`inv relative w-[360px] overflow-hidden font-['Manrope',system-ui,sans-serif] ${interactive ? "" : "static"}`} style={vars}>
      <style>{INVITE_CSS}</style>

      {/* hero */}
      <section className="inv-hero relative h-[620px] overflow-hidden">
        <Decor kind={t.id} />
        <div className="inv-heroname relative pt-[68px] text-center">
          <div className="inv-kicker"><Kicker>Together with their families</Kicker></div>
          <div className={`inv-names mt-5 leading-[.95] ${t.foil ? "inv-foil" : ""}`} style={nameStyle}>
            <div className="nm">{c.a}</div>
            <div className="inv-amp my-1 inline-block text-[0.5em] opacity-80" style={{ ...(t.script ? {} : { fontStyle: "italic" }), ...(t.foil ? { backgroundImage: t.foil, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : {}) }}>&amp;</div>
            <div className="nm">{c.b}</div>
          </div>
          <p className="inv-sub mx-auto mt-4 max-w-[250px] text-[10px] font-semibold uppercase leading-relaxed tracking-[0.26em] text-[var(--mu)]">{content?.title?.trim() || "invite you to celebrate their wedding"}</p>
        </div>
        <div className="absolute bottom-0 left-1/2 h-[300px] w-[330px] -translate-x-1/2">
          <div className="inv-back absolute inset-0">
          {t.shape === "arch" ? (
            <>
              <div className="absolute bottom-0 left-1/2 h-[250px] w-[230px] -translate-x-1/2 rounded-t-full ring-1 ring-[var(--ln)]" style={{ background: t.backdrop }} />
              <div className="absolute -bottom-px left-1/2 h-[266px] w-[250px] -translate-x-1/2 rounded-t-full border border-b-0 border-[var(--ln)]" />
            </>
          ) : (
            <>
              <div className="absolute -bottom-10 left-1/2 h-[300px] w-[300px] -translate-x-1/2 rounded-full" style={{ background: t.backdrop }} />
              <div className="inv-spin absolute -bottom-[58px] left-1/2 -ml-[168px] h-[336px] w-[336px] rounded-full border border-dashed border-[var(--ln)]" />
            </>
          )}
          </div>
          <img src={src} alt={`${c.a} and ${c.b}`} className="inv-photo absolute inset-0 h-full w-full object-contain object-bottom drop-shadow-[0_18px_24px_rgba(0,0,0,.25)]" />
        </div>
      </section>

      {/* date */}
      <section className={sec} data-r>
        <Kicker>Save the date</Kicker>
        <div className="mt-5 flex items-center justify-center gap-5">
          <span className="w-20 border-y border-[var(--ln)] py-2 text-center text-[11px] font-semibold uppercase tracking-[0.22em]">{fmt(c.date, { weekday: "long" })}</span>
          <span className="text-center leading-none" style={{ fontFamily: t.script ? "'Cormorant Garamond',Georgia,serif" : t.display }}>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--mu)] font-['Manrope',sans-serif]">{fmt(c.date, { month: "long" })}</span>
            <span className="block text-[68px] font-semibold text-[var(--ac)]">{fmt(c.date, { day: "numeric" })}</span>
            <span className="block text-[13px] tracking-[0.3em] font-['Manrope',sans-serif]">{fmt(c.date, { year: "numeric" })}</span>
          </span>
          <span className="w-20 border-y border-[var(--ln)] py-2 text-center text-[11px] font-semibold uppercase tracking-[0.22em]">at {time}</span>
        </div>
      </section>

      {/* countdown */}
      <section className={`${sec} pt-2`} data-r>
        <Heading t={t}>Counting down to forever</Heading>
        <div className="inv-cd mt-6 grid grid-cols-4 gap-2">
          {left.map((n, i) => (
            <div key={i} className="rounded-2xl bg-[var(--pn)] py-3 text-center ring-1 ring-[var(--ln)]">
              <span className="block text-[28px] font-semibold leading-none tabular-nums" style={{ fontFamily: t.script ? "'Cormorant Garamond',Georgia,serif" : t.display }}><span key={n} className="inv-flip">{n}</span></span>
              <span className="mt-1 block text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[var(--mu)]">{["Days", "Hours", "Mins", "Secs"][i]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* venue */}
      <section className={sec} data-r>
        <Heading t={t}>The celebration</Heading>
        <Rule />
        <div className="space-y-3">
          {[["Ceremony", c.ceremony, time], ["Reception", c.reception, "14:00"]].map(([l, v, h]) => (
            <div key={l} className={`inv-venue ${card} flex items-center gap-4`}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--ac)] text-[var(--on)]"><MapPin className="h-5 w-5" /></span>
              <span className="flex-1">
                <span className="block text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[var(--mu)]">{l} · {h}</span>
                <span className="mt-0.5 block text-[15px] font-semibold">{v}</span>
                <span className="block text-[12px] text-[var(--mu)]">{c.city}</span>
              </span>
              <a href={mapFor(v, l === "Ceremony" ? content?.ceremonyAddress : content?.receptionAddress)} target="_blank" rel="noreferrer" tabIndex={interactive ? 0 : -1} className="rounded-full px-3 py-2 text-[11px] font-semibold text-[var(--ac)] ring-1 ring-[var(--ln)]">Map</a>
            </div>
          ))}
        </div>
      </section>

      {/* couple story */}
      {content?.story?.trim() && <section className={sec} data-r>
        <Heading t={t}>Our story</Heading><Rule />
        <p className="whitespace-pre-wrap text-center text-[13.5px] leading-7 text-[var(--mu)]">{content.story}</p>
      </section>}

      {/* programme */}
      {timeline.length > 0 && <section className={sec} data-r>
        <Heading t={t}>Order of the day</Heading><Rule />
        <ol className="inv-tl relative mx-auto w-[270px]">
          <span className="inv-line absolute bottom-3 left-[68px] top-3 w-px bg-[var(--ac)] opacity-60" />
          {timeline.map((item, index) => <li key={item.title + index} className="relative flex items-start gap-5 py-2.5">
            <span className="w-12 shrink-0 pt-0.5 text-right text-[13px] font-semibold tabular-nums">{item.time || "TBC"}</span>
            <span className="relative z-10 mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--ac)] ring-4 ring-[var(--pn)]" />
            <span className="text-[13.5px]"><span className="block">{item.title}</span>{item.description && <span className="mt-1 block text-[11px] leading-relaxed text-[var(--mu)]">{item.description}</span>}</span>
          </li>)}
        </ol>
      </section>}

      {/* gifts */}
      {hasGifts && <section className={sec} data-r>
        <div className={card}>
          <div className="flex items-center gap-2 text-[var(--ac)]"><Gift className="h-4 w-4" /><span className="text-[10px] font-semibold uppercase tracking-[0.24em]">Gifts</span></div>
          {gifts.message && <p className="mt-2 text-[13.5px] leading-relaxed">{gifts.message}</p>}
          <div className="mt-3 space-y-2 text-[12px] text-[var(--mu)]">
            {gifts.accountName && <p><strong className="text-[var(--tx)]">Account name:</strong> {gifts.accountName}</p>}
            {gifts.bankName && <p><strong className="text-[var(--tx)]">Bank:</strong> {gifts.bankName}</p>}
            {gifts.accountNumber && <p><strong className="text-[var(--tx)]">Account number:</strong> {gifts.accountNumber}</p>}
            {gifts.mobileMoney && <p><strong className="text-[var(--tx)]">Mobile money:</strong> {gifts.mobileMoney}</p>}
          </div>
        </div>
      </section>}
      {content?.musicUrl?.trim() && <section className={sec} data-r>
        <div className={card}><p className="mb-3 text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--mu)]">A song for our day</p>
          <audio controls preload="none" className="w-full" src={content.musicUrl}>Your browser does not support audio playback.</audio>
        </div>
      </section>}

      {/* rsvp */}
      <section className={`${sec} pb-14`} data-r>
        <Heading t={t}>Will you join us?</Heading>
        <Rule />
        <Rsvp t={t} c={c} interactive={interactive} invitationSlug={invitationSlug} invitationCode={invitationCode} invitedGuestName={invitedGuestName} maxGuests={maxGuests} allowPriceSelection={allowPriceSelection} pricingOptions={pricingOptions} checkinToken={checkinToken} />
      </section>

      <footer className="relative px-7 pb-24 pt-4 text-center">
        <p className={`text-[38px] leading-none ${t.foil ? "inv-foil" : ""}`} style={nameStyle}>{c.a[0]} &amp; {c.b[0]}</p>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[var(--mu)]"><Clock className="h-3 w-3" /> {fmt(c.date, { day: "numeric", month: "short", year: "numeric" })}</p>
        <p className="mt-6 text-[10px] text-[var(--mu)]">Made with Digital Events</p>
      </footer>
    </div>
  );
}
