"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Physics2DPlugin } from "gsap/Physics2DPlugin";
import { ArrowRight, MapPin } from "lucide-react";
import { Decor } from "./decor";
import type { Couple, Theme } from "./themes";

gsap.registerPlugin(SplitText, DrawSVGPlugin, Physics2DPlugin);

const CW = 300, CH = 440, EW = 340, EH = 226;
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lusaka", ...o }).format(new Date(iso));

function nameFont(t: Theme, size: number): CSSProperties {
  return {
    fontFamily: t.display, fontStyle: t.italic ? "italic" : "normal", fontWeight: t.script ? 400 : t.caps ? 600 : 500,
    fontSize: t.script ? size * 1.2 : t.caps ? size * 0.68 : size, letterSpacing: t.caps ? ".08em" : "-.01em", textTransform: t.caps ? "uppercase" : undefined,
    ...(t.foil ? { backgroundImage: t.foil, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : { color: t.text }),
  };
}

function Band({ bottom = false }: { bottom?: boolean }) {
  return (
    <div className={`absolute inset-x-0 ${bottom ? "bottom-0 rotate-180" : "top-0"} h-[26px]`}>
      <div className="h-[17px] bg-[length:22px_17px] [background-image:linear-gradient(135deg,transparent_50%,#127a70_50%),linear-gradient(225deg,transparent_50%,#127a70_50%)] bg-[#e25d24] [background-position:0_0,11px_0]" />
      <div className="h-[9px] bg-[#1d1d1d] [background-image:radial-gradient(circle,#f6c955_2.5px,transparent_3px)] bg-[length:12px_9px]" />
    </div>
  );
}

// Front of the gatefold: the medallion is split down the seam between the two doors.
function Cover({ t, c }: { t: Theme; c: Couple }) {
  return (
    <div className="absolute inset-0" style={{ background: t.bg, color: t.text, width: CW }}>
      {t.id === "chitenge" && (<><Band /><Band bottom /></>)}
      <div className="absolute inset-3 rounded-[14px] border" style={{ borderColor: t.line }} />
      <div className="absolute inset-[19px] rounded-[10px] border opacity-50" style={{ borderColor: t.line }} />
      <p className="absolute inset-x-0 top-[58px] text-center text-[8.5px] font-semibold uppercase tracking-[0.36em]" style={{ color: t.muted }}>You&apos;re invited to</p>
      <p className="absolute inset-x-0 top-[74px] text-center text-[8.5px] font-semibold uppercase tracking-[0.36em]" style={{ color: t.muted }}>the wedding of</p>
      <div className="absolute left-1/2 top-1/2 grid h-[138px] w-[138px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full" style={{ background: t.backdrop.includes("radial") ? t.panel : t.backdrop, boxShadow: `0 0 0 1px ${t.line}, 0 0 0 8px ${t.panel}, 0 0 0 9px ${t.line}, 0 20px 40px -20px rgba(0,0,0,.4)` }}>
        <span className="leading-none" style={nameFont(t, 46)}>{c.a[0]}<span className="mx-1 opacity-70" style={{ fontSize: "0.6em" }}>&amp;</span>{c.b[0]}</span>
      </div>
      <p className="absolute inset-x-0 bottom-[78px] text-center leading-tight" style={nameFont(t, 22)}>{c.a} &amp; {c.b}</p>
      <p className="absolute inset-x-0 bottom-[56px] text-center text-[9px] font-semibold tracking-[0.3em]" style={{ color: t.muted }}>{fmt(c.date, { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, " · ")}</p>
    </div>
  );
}

// Inner side of each door: the details travel with the door as it opens.
function DoorBack({ t, c, side }: { t: Theme; c: Couple; side: "l" | "r" }) {
  const isL = side === "l";
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center" style={{ background: t.bg, color: t.text }}>
      <div className="absolute inset-0" style={{ background: `linear-gradient(${isL ? 90 : 270}deg, rgba(0,0,0,.12), transparent 40%)` }} />
      <div className="absolute inset-3 rounded-[12px] border" style={{ borderColor: t.line }} />
      <span className="relative grid h-9 w-9 place-items-center rounded-full" style={{ background: t.accent, color: t.onAccent }}><MapPin className="h-4 w-4" /></span>
      <p className="relative mt-3 text-[8px] font-semibold uppercase tracking-[0.3em]" style={{ color: t.muted }}>{isL ? "The ceremony" : "The reception"}</p>
      <p className="relative mt-2 text-[17px] leading-tight" style={{ fontFamily: t.script ? "'Cormorant Garamond',Georgia,serif" : t.display, fontStyle: "italic" }}>{isL ? c.ceremony : c.reception}</p>
      <p className="relative mt-1.5 text-[10px]" style={{ color: t.muted }}>{isL ? fmt(c.date, { hour: "2-digit", minute: "2-digit", hour12: false }) : "14:00"} · {c.city}</p>
    </div>
  );
}

function Inside({ t, c, photo }: { t: Theme; c: Couple; photo: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: t.bg, color: t.text }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${CW / 360})` }}><Decor kind={t.id} /></div>
      <p className="op-in-kicker absolute inset-x-0 top-[50px] text-center text-[8px] font-semibold uppercase tracking-[0.32em]" style={{ color: t.muted }}>Together with their families</p>
      <div className="op-in-names absolute inset-x-0 top-[68px] text-center leading-[.95]" style={nameFont(t, 40)}>
        <div className="nm">{c.a}</div>
        <div className="op-in-amp my-0.5 inline-block opacity-80" style={{ fontSize: "0.5em", ...(t.foil ? { backgroundImage: t.foil, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : {}) }}>&amp;</div>
        <div className="nm">{c.b}</div>
      </div>
      <svg className="op-in-rule absolute left-1/2 top-[188px] -translate-x-1/2" width="150" height="14" viewBox="0 0 150 14" fill="none" stroke={t.accent} strokeWidth="1"><path d="M2 7H62M88 7H148" /><path d="M75 12s-7-4-7-8a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 4-7 8-7 8z" /></svg>
      <p className="op-in-date absolute inset-x-0 top-[208px] text-center text-[9px] font-semibold uppercase tracking-[0.28em]" style={{ color: t.muted }}>{fmt(c.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
      <div className="op-in-back absolute bottom-0 left-1/2 h-[170px] w-[170px] -translate-x-1/2 translate-y-6 rounded-t-full" style={{ background: t.backdrop }} />
      <div className="absolute bottom-0 left-1/2 h-[210px] w-[220px] -translate-x-1/2">
        <img className="op-in-photo absolute inset-0 h-full w-full object-contain object-bottom" src={photo} alt="" />
      </div>
    </div>
  );
}

const PARTICLE: Record<Theme["id"], (i: number) => CSSProperties> = {
  royal: (i) => ({ width: 4 + (i % 4), height: 4 + (i % 4), borderRadius: i % 3 ? "50%" : 1, background: "radial-gradient(circle at 30% 30%,#fff6d5,#d9b56e 60%,#a37a33)" }),
  ivory: (i) => ({ width: 3 + (i % 4), height: 3 + (i % 4), borderRadius: "50%", background: i % 2 ? "#e9d3ad" : "radial-gradient(circle,#fffaf0,#c9a157)" }),
  emerald: (i) => ({ width: 4 + (i % 3), height: 4 + (i % 3), borderRadius: i % 2 ? "50%" : 1, background: "radial-gradient(circle at 30% 30%,#fff3cf,#cfae6c 60%,#8f6c30)" }),
  chitenge: (i) => ({ width: 7, height: 7, borderRadius: 1, background: ["#e25d24", "#127a70", "#f6c955", "#1d1d1d"][i % 4] }),
  blush: (i) => ({ width: 10, height: 14, borderRadius: "60% 0 60% 0", background: i % 2 ? "#f2a7bb" : "#fbd0db" }),
  sage: (i) => ({ width: 13, height: 6, borderRadius: "50%", background: i % 2 ? "#7fa06d" : "#a9c296" }),
};

export function Opening({ t, c, photo, onOpenStart, onDone }: { t: Theme; c: Couple; photo: string; onOpenStart: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const float = useRef<gsap.core.Tween | null>(null);
  const [stage, setStage] = useState<"sealed" | "opening" | "revealed">("sealed");
  const [fit, setFit] = useState({ s: 1, angle: 160 });

  useLayoutEffect(() => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const angle = vw < 640 ? 118 : 160;
    const openW = CW + CW * Math.abs(Math.cos((angle * Math.PI) / 180));
    setFit({ s: Math.min(1, (vw - 28) / openW, (vh - 170) / CH), angle });
    const ctx = gsap.context(() => {
      gsap.set(".op-card", { xPercent: -50, yPercent: -50, scale: 0.48, y: 6 });
      gsap.from(".op-float", { y: 180, rotation: -9, opacity: 0, duration: 1.2, ease: "power3.out" });
      float.current = gsap.to(".op-float", { y: -12, rotation: 1.5, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.2 });
      gsap.to(".op-glow", { scale: 1.8, opacity: 0, duration: 2, repeat: -1, ease: "power1.out" });
      gsap.from(".op-hint", { opacity: 0, y: 14, duration: 0.8, delay: 0.9 });
    }, root);
    return () => ctx.revert();
  }, []);

  const burst = () => {
    const fx = root.current?.querySelector(".op-fx");
    if (!fx) return;
    for (let i = 0; i < 56; i++) {
      const el = document.createElement("i");
      el.className = "absolute left-0 top-0";
      Object.assign(el.style, PARTICLE[t.id](i));
      fx.appendChild(el);
      gsap.fromTo(el, { x: gsap.utils.random(-60, 60), y: gsap.utils.random(-40, 40), opacity: 1, scale: gsap.utils.random(0.6, 1.3) }, {
        duration: gsap.utils.random(1.8, 3.2), physics2D: { velocity: gsap.utils.random(240, 640), angle: gsap.utils.random(195, 345), gravity: 380 },
        rotation: gsap.utils.random(-420, 420), opacity: 0, ease: "power1.in", onComplete: () => el.remove(),
      });
    }
  };

  const open = () => {
    if (stage !== "sealed") return;
    setStage("opening");
    onOpenStart();
    float.current?.kill();
    const q = gsap.utils.selector(root);
    const split = SplitText.create(q(".op-in-names .nm"), { type: "chars" });
    if (t.foil) split.chars.forEach((ch) => Object.assign((ch as HTMLElement).style, { backgroundImage: t.foil, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }));
    const tl = gsap.timeline({ onComplete: () => { split.revert(); setStage("revealed"); } });
    tl.to(q(".op-hint"), { opacity: 0, y: 12, duration: 0.3 })
      .to(q(".op-float"), { y: 0, rotation: 0, duration: 0.35, ease: "power2.out" }, "<")
      .to(q(".op-seal-l"), { x: -54, y: 26, rotation: -40, opacity: 0, duration: 0.65, ease: "power2.out" }, "<0.15")
      .to(q(".op-seal-r"), { x: 54, y: 26, rotation: 40, opacity: 0, duration: 0.65, ease: "power2.out" }, "<")
      .to(q(".op-flap"), { rotateX: 180, duration: 0.75, ease: "power2.inOut" }, "<0.1")
      .set(q(".op-flap"), { zIndex: 1 }, "-=0.35")
      .to(q(".op-card"), { y: -EH * 0.78, scale: 0.55, duration: 0.85, ease: "power2.out" }, "-=0.05")
      .set(q(".op-card"), { zIndex: 20 })
      .to(q(".op-envpart"), { y: 560, opacity: 0, rotation: 6, duration: 0.9, ease: "power2.in" })
      .to(q(".op-card"), { y: 0, scale: 1, duration: 1.15, ease: "power3.inOut" }, "<0.05")
      .to(q(".op-door-l"), { rotateY: -fit.angle, duration: 1.6, ease: "power3.inOut" }, "-=0.2")
      .to(q(".op-door-r"), { rotateY: fit.angle, duration: 1.6, ease: "power3.inOut" }, "<")
      .to(q(".op-shade"), { opacity: 0, duration: 1.3 }, "<0.25")
      .add(burst, "<0.55")
      .from(q(".op-in-kicker"), { opacity: 0, y: 10, duration: 0.6 }, "<0.2")
      .from(split.chars, { yPercent: 120, opacity: 0, rotateX: -90, stagger: 0.04, duration: 0.85, ease: "back.out(1.7)" }, "<0.1")
      .from(q(".op-in-amp"), { scale: 0, rotation: -120, opacity: 0, duration: 0.7, ease: "back.out(2.2)", clearProps: "transform" }, "<0.3")
      .fromTo(q(".op-in-rule path"), { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", duration: 1, ease: "power2.out" }, "<0.2")
      .from(q(".op-in-date"), { opacity: 0, letterSpacing: "0.6em", duration: 0.9, ease: "power2.out" }, "<0.2")
      .from(q(".op-in-back"), { scale: 0.4, opacity: 0, duration: 1, ease: "power3.out" }, "<")
      .from(q(".op-in-photo"), { y: 90, opacity: 0, duration: 1.2, ease: "power3.out" }, "<0.1");
  };

  const finish = () => {
    gsap.to(root.current, { scale: 1.12, opacity: 0, duration: 0.55, ease: "power2.in", onComplete: onDone });
  };

  const [e1, e2] = t.envelope;
  const sealBg = t.foil ?? `radial-gradient(circle at 35% 30%,#ffffff88,${t.accent})`;
  const seal = (cls: string, clip: string) => (
    <span className={`${cls} absolute left-1/2 top-[52%] z-40 -ml-8 -mt-8 grid h-16 w-16 place-items-center rounded-full shadow-[0_6px_16px_rgba(0,0,0,.35),inset_0_2px_0_rgba(255,255,255,.5)]`} style={{ background: sealBg, clipPath: clip }}>
      <span className="text-[22px] font-semibold italic text-[#3a1c12]/80" style={{ fontFamily: "'Cormorant Garamond',Georgia,serif" }}>{c.a[0]}&amp;{c.b[0]}</span>
    </span>
  );

  return (
    <div ref={root} className="relative flex h-full w-full flex-col items-center justify-center">
      <div style={{ transform: `scale(${fit.s})` }}>
        <div className="op-float relative cursor-pointer [perspective:1600px]" style={{ width: EW, height: EH }} onClick={open} role="button" tabIndex={0} aria-label="Open the invitation" onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && open()}>
          {/* envelope back */}
          <span className="op-envpart absolute inset-0 z-[1] rounded-[22px] shadow-[0_0_90px_-10px_var(--g),0_40px_60px_-30px_rgba(0,0,0,.65)]" style={{ background: `linear-gradient(160deg,${e1},${e2})`, ["--g" as string]: t.accent }} />
          {/* the gatefold card */}
          <div className="op-card absolute left-1/2 top-1/2 z-[2] [perspective:1500px]" style={{ width: CW, height: CH }}>
            <div className="absolute inset-0 overflow-hidden rounded-[18px] shadow-[0_30px_60px_-24px_rgba(0,0,0,.55)]">
              <Inside t={t} c={c} photo={photo} />
              <div className="op-shade pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.35),transparent_25%,transparent_75%,rgba(0,0,0,.35))]" />
            </div>
            <div className="op-fx pointer-events-none absolute left-1/2 top-[45%] z-30" />
            {(["l", "r"] as const).map((side) => (
              <div key={side} className={`op-door-${side} absolute top-0 h-full [transform-style:preserve-3d] ${side === "l" ? "left-0 origin-left" : "right-0 origin-right"}`} style={{ width: CW / 2 }}>
                <div className={`absolute inset-0 overflow-hidden [backface-visibility:hidden] ${side === "l" ? "rounded-l-[18px]" : "rounded-r-[18px]"}`}>
                  <div className="absolute top-0 h-full" style={{ left: side === "l" ? 0 : -CW / 2, width: CW }}><Cover t={t} c={c} /></div>
                  <div className="absolute inset-0" style={{ background: `linear-gradient(${side === "l" ? 270 : 90}deg, rgba(0,0,0,.18), transparent 18%)` }} />
                </div>
                <div className={`absolute inset-0 overflow-hidden [backface-visibility:hidden] [transform:rotateY(180deg)] ${side === "l" ? "rounded-r-[18px]" : "rounded-l-[18px]"}`}>
                  <DoorBack t={t} c={c} side={side} />
                </div>
              </div>
            ))}
          </div>
          {/* front pocket */}
          <span className="op-envpart absolute inset-0 z-[3] rounded-[22px] [clip-path:polygon(0_0,50%_54%,100%_0,100%_100%,0_100%)]" style={{ background: `linear-gradient(200deg,${e1},${e2})` }} />
          <span className="op-envpart absolute inset-0 z-[3] rounded-[22px] [clip-path:polygon(0_0,50%_54%,100%_0,100%_100%,0_100%)] bg-[linear-gradient(180deg,rgba(255,255,255,.16),transparent_45%)]" />
          {/* flap */}
          <span className="op-envpart op-flap absolute inset-x-0 top-0 z-[4] h-[58%] origin-top rounded-t-[22px] [clip-path:polygon(0_0,100%_0,50%_100%)]" style={{ background: `linear-gradient(180deg,${e1},${e2})`, filter: "brightness(1.1)" }} />
          {/* wax seal, cracks in two */}
          <span className="op-envpart op-glow pointer-events-none absolute left-1/2 top-[52%] z-[39] -ml-8 -mt-8 h-16 w-16 rounded-full ring-2 ring-white/60" />
          <span className="op-envpart">{seal("op-seal-l", "inset(0 50% 0 0)")}{seal("op-seal-r", "inset(0 0 0 50%)")}</span>
        </div>
      </div>

      <p className="op-hint pointer-events-none absolute bottom-[12%] text-center text-white/80">
        <span className="block text-[24px] italic text-white" style={{ fontFamily: "'Cormorant Garamond',Georgia,serif" }}>You&apos;ve been invited</span>
        <span className="mt-1 block text-sm">Tap the envelope to open</span>
      </p>

      {stage === "revealed" && (
        <div className="absolute bottom-[5%] flex flex-col items-center gap-3 [animation:op-up_.6s_ease_both] sm:flex-row">
          <style>{`@keyframes op-up{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}`}</style>
          <button type="button" onClick={finish} className="flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold shadow-[0_14px_30px_-12px_rgba(0,0,0,.6)]" style={{ background: t.accent, color: t.onAccent }}>
            View the full invitation <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
