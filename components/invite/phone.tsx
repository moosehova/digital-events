"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { InviteScreen } from "./invite-screen";
import type { Couple, Theme } from "./themes";

// A realistic phone frame that scales with its width (uses container query units).
export function PhoneFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`@container ${className}`}>
      <div className="relative aspect-[9/19] rounded-[14cqw] bg-[linear-gradient(135deg,#e6dde1,#8f828a_18%,#f6f1f3_42%,#7f727a_72%,#d6ccd1)] p-[3.2cqw] shadow-[inset_0_0_0_1px_rgba(255,255,255,.6),0_0_0_1px_rgba(45,20,49,.25),0_18px_28px_-16px_rgba(45,20,49,.45),0_50px_80px_-40px_rgba(91,33,96,.6)]">
        <span aria-hidden className="absolute -right-[1.2cqw] top-[24%] h-[11%] w-[1.2cqw] rounded-r bg-[linear-gradient(90deg,#8f828a,#cfc4ca)]" />
        <span aria-hidden className="absolute -left-[1.2cqw] top-[19%] h-[7%] w-[1.2cqw] rounded-l bg-[linear-gradient(270deg,#8f828a,#cfc4ca)]" />
        <span aria-hidden className="absolute -left-[1.2cqw] top-[28%] h-[7%] w-[1.2cqw] rounded-l bg-[linear-gradient(270deg,#8f828a,#cfc4ca)]" />
        <div className="relative h-full overflow-hidden rounded-[11cqw] bg-black shadow-[0_0_0_1cqw_#0d0710]">
          {children}
          <span aria-hidden className="absolute left-1/2 top-[1.8%] z-20 h-[3.4%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
          <span aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(118deg,rgba(255,255,255,.2),transparent_34%)]" />
        </div>
      </div>
    </div>
  );
}

// An invitation screen shrunk to fit whatever box it's in. Not interactive.
export function ScaledScreen({ t, c, hoverScroll = false, autoScroll = false }: { t: Theme; c: Couple; hoverScroll?: boolean; autoScroll?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.7);
  const [travel, setTravel] = useState(0);
  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => {
      const scale = el.clientWidth / 360;
      setS(scale);
      if (inner.current) setTravel(Math.max(0, inner.current.scrollHeight - el.clientHeight / scale));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden" aria-hidden>
      <div style={{ width: 360, transform: `scale(${s})`, transformOrigin: "0 0" }}>
        <div
          ref={inner}
          className={hoverScroll ? "transition-transform duration-[3200ms] ease-in-out group-hover:[transform:translateY(calc(var(--travel)*-0.42))]" : autoScroll ? "[animation:inv-autoscroll_26s_ease-in-out_infinite]" : ""}
          style={{ ["--travel" as string]: `${travel}px` }}
        >
          <InviteScreen t={t} c={c} />
        </div>
      </div>
      <style>{`@keyframes inv-autoscroll{0%,12%{transform:translateY(0)}48%,60%{transform:translateY(calc(var(--travel) * -1))}96%,100%{transform:translateY(0)}}@media (prefers-reduced-motion:reduce){[style*="--travel"]{animation:none!important}}`}</style>
    </div>
  );
}
