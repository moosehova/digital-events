"use client";

import Link from "next/link";
import { useState } from "react";

type Step = "details" | "invitation" | "preview" | "guests";

export function EventWorkspaceNav({ eventId, active }: { eventId: string; active: Step }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = [
    { key: "details", label: "Event details", hint: "Couple, date & venues", href: `/admin/events/${eventId}`, step: "01" },
    { key: "invitation", label: "Invitation studio", hint: "Design & guest content", href: `/admin/events/${eventId}/invitation`, step: "02" },
    { key: "preview", label: "Preview", hint: "Review saved invitation", href: `/admin/events/${eventId}/preview`, step: "03" },
    { key: "guests", label: "Guest responses", hint: "RSVPs & attendance", href: `/admin/events/${eventId}/guests`, step: "04" },
  ] as const;
  const current = items.find((item) => item.key === active)!;

  return (
    <nav aria-label="Event workspace" className="mb-7 rounded-2xl border border-[#eee7ee] bg-white p-2 shadow-sm">
      <div className="flex items-center justify-between gap-3 px-3 py-2 md:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#512653] text-xs font-bold text-white">{current.step}</span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-[#2d1431]">{current.label}</span>
            <span className="block text-xs text-[#988898]">{current.hint}</span>
          </span>
        </div>
        <button type="button" aria-expanded={mobileOpen} aria-controls="event-workspace-mobile-menu"
          onClick={() => setMobileOpen((open) => !open)}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#eadfea] px-3 py-2 text-sm font-semibold text-[#765179] hover:bg-[#faf6fa]">
          <span aria-hidden="true" className="text-base leading-none">{mobileOpen ? "×" : "☰"}</span>
          {mobileOpen ? "Close" : "Menu"}
        </button>
      </div>

      <div id="event-workspace-mobile-menu" className={`${mobileOpen ? "grid" : "hidden"} gap-2 border-t border-[#f0eaf0] pt-2 md:hidden`}>
        {items.map((item) => {
          const selected = active === item.key;
          return (
            <Link key={item.key} href={item.href} prefetch={true} aria-current={selected ? "step" : undefined}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 transition ${selected ? "bg-[#512653] text-white" : "text-[#765179] hover:bg-[#faf6fa]"}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${selected ? "bg-white/15 text-white" : "bg-[#f3edf3] text-[#765179]"}`}>{item.step}</span>
              <span className="min-w-0 text-left">
                <span className="block text-sm font-semibold">{item.label}</span>
                <span className={`mt-0.5 block text-xs ${selected ? "text-white/70" : "text-[#988898]"}`}>{item.hint}</span>
              </span>
              {selected && <span className="ml-auto text-xs font-semibold">Current</span>}
            </Link>
          );
        })}
      </div>

      <div className="hidden gap-2 md:grid md:grid-cols-2">
        {items.map((item) => {
          const selected = active === item.key;
          return (
            <Link key={item.key} href={item.href} prefetch={true} aria-current={selected ? "step" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 transition ${selected ? "bg-[#512653] text-white shadow-sm" : "text-[#765179] hover:bg-[#faf6fa]"}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${selected ? "bg-white/15 text-white" : "bg-[#f3edf3] text-[#765179]"}`}>{item.step}</span>
              <span className="min-w-0 text-left">
                <span className="block text-sm font-semibold">{item.label}</span>
                <span className={`mt-0.5 block text-xs ${selected ? "text-white/70" : "text-[#988898]"}`}>{item.hint}</span>
              </span>
              {selected && <span className="ml-auto text-xs font-semibold">Current</span>}
            </Link>
          );
        })}
      </div>
      <div className="mt-2 hidden flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#f0eaf0] px-3 pt-3 text-xs text-[#aa9daa] sm:flex">
        <span className="font-semibold text-[#765179]">Next steps</span>
        <span>05 Guest management</span><span>06 Invitation analytics</span>
        <span className="ml-auto">More tools coming soon</span>
      </div>
    </nav>
  );
}
