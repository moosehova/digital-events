"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { MessageCircle, Music2, Pause, RotateCcw, X } from "lucide-react";
import { waLink } from "@/lib/site-config";
import { InviteScreen } from "./invite-screen";
import { MusicBox } from "./music";
import { Opening } from "./opening";
import { PhoneFrame } from "./phone";
import type { Couple, Theme } from "./themes";

type Phase = "opening" | "open";

// Scales the 360px-wide invitation to fit its box.
function useFit(max = 1) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [z, setZ] = useState(1);
  useEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(() => setZ(Math.min(max, el.clientWidth / 360)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el, max]);
  return [setEl, z] as const;
}

export function InviteModal({ t, c, onClose }: { t: Theme; c: Couple; onClose: () => void }) {
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [phase, setPhase] = useState<Phase>(reduce ? "open" : "opening");
  const [run, setRun] = useState(0);
  const [desktop, setDesktop] = useState(true);
  useEffect(() => setDesktop(window.matchMedia("(min-width: 768px)").matches), []);
  const photo = asset(c.photo ?? "/couple.webp");
  const [playing, setPlaying] = useState(false);
  const music = useRef<MusicBox | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [mRef, mZ] = useFit(1.3); // fill the phone screen edge to edge
  const [dRef, dZ] = useFit();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      timers.current.forEach(clearTimeout);
      music.current?.stop();
    };
  }, [onClose]);

  const startMusic = () => {
    music.current = music.current ?? new MusicBox();
    if (!music.current.playing) { music.current.start(); setPlaying(true); }
  };
  const replay = () => { setRun((r) => r + 1); setPhase("opening"); };
  const toggleMusic = () => {
    music.current = music.current ?? new MusicBox();
    if (music.current.playing) { music.current.stop(); setPlaying(false); } else { music.current.start(); setPlaying(true); }
  };

  const musicBar = (
    <button type="button" onClick={toggleMusic} className="flex items-center gap-3 rounded-full bg-black/45 py-2 pl-2 pr-4 text-left text-white backdrop-blur-md ring-1 ring-white/15">
      <span className="grid h-9 w-9 place-items-center rounded-full" style={{ background: t.accent, color: t.onAccent }}>{playing ? <Pause className="h-4 w-4" /> : <Music2 className="h-4 w-4" />}</span>
      <span>
        <span className="block text-[12px] font-semibold leading-tight">{playing ? "Now playing" : "Play our song"}</span>
        <span className="block text-[10.5px] text-white/70">Canon in D · music box</span>
      </span>
      {playing && <span className="ml-1 flex h-4 items-end gap-0.5">{[0, 1, 2, 3].map((i) => <span key={i} className="w-[3px] animate-[eq_1s_ease-in-out_infinite] rounded-full bg-white/80" style={{ animationDelay: `${i * -0.25}s`, height: "100%" }} />)}</span>}
    </button>
  );

  return (
    <div role="dialog" aria-modal="true" aria-label={`${t.name} invitation preview`} className="fixed inset-0 z-[100] flex items-center justify-center bg-[#16081a]/85 backdrop-blur-md">
      <style>{`@keyframes eq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}@keyframes inv-in{from{opacity:0;transform:translateY(40px) scale(.94)}to{opacity:1;transform:none}}`}</style>
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[100px]" style={{ background: t.accent }} />

      <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close preview" className="absolute right-4 top-4 z-30 grid h-11 w-11 place-items-center rounded-full bg-black/45 text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-black/60">
        <X className="h-5 w-5" />
      </button>

      {phase === "opening" && (
        <div className="absolute inset-0 z-10">
          <Opening key={run} t={t} c={c} photo={photo} onOpenStart={startMusic} onDone={() => setPhase("open")} />
        </div>
      )}

      {phase === "open" && (
        <div className="relative z-10 flex h-full w-full items-center justify-center gap-10 md:h-auto md:w-auto [animation:inv-in_.8s_cubic-bezier(.2,.8,.2,1)_both]">
          {/* phones: full screen */}
          {!desktop && (<>
          <div ref={mRef} data-scroller className="absolute inset-0 overflow-y-auto overscroll-contain" style={{ background: t.bg }}>
            <div className="mx-auto w-[360px]" style={{ zoom: mZ }}><InviteScreen t={t} c={c} photo={photo} interactive /></div>
          </div>
          <div className="fixed inset-x-0 bottom-5 z-20 flex justify-center">{musicBar}</div>
          <a href={waLink(`Hi Digital Events! I'd like the ${t.name} design for my wedding.`)} className="fixed left-4 top-4 z-30 flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-semibold text-[#5b2160] shadow-lg">
            <MessageCircle className="h-4 w-4" /> Use this design
          </a>
          </>)}

          {/* larger screens: inside a phone */}
          {desktop && (<>
          <div className="relative">
            <PhoneFrame className="w-[min(384px,calc((100vh-64px)*9/19))]">
              <div ref={dRef} data-scroller className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ background: t.bg }}>
                <div className="mx-auto w-[360px]" style={{ zoom: dZ }}><InviteScreen t={t} c={c} photo={photo} interactive /></div>
              </div>
              <div className="absolute inset-x-0 bottom-5 z-30 flex justify-center">{musicBar}</div>
            </PhoneFrame>
          </div>
          <div className="w-64 text-white">
            <p className="text-[13px] uppercase tracking-[0.24em] text-white/60">Design</p>
            <p className="mt-1 text-4xl italic" style={{ fontFamily: "'Cormorant Garamond',Georgia,serif" }}>{t.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{t.tagline}. Scroll the invite, try the RSVP and play the music, just like your guests will.</p>
            <a href={waLink(`Hi Digital Events! I'd like the ${t.name} design for my wedding.`)} className="mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-white text-[15px] font-semibold text-[#5b2160] transition hover:bg-[#f3d9df]">
              <MessageCircle className="h-5 w-5" /> Use this design
            </a>
            <button type="button" onClick={replay} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold text-white ring-1 ring-white/25 transition hover:ring-white/50">
              <RotateCcw className="h-4 w-4" /> Replay opening
            </button>
            <p className="mt-4 text-xs text-white/50">Sample names and details. Yours are fully customised.</p>
          </div>
          </>)}
        </div>
      )}
    </div>
  );
}
