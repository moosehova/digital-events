"use client";

import Link from "next/link";

type Step = "details" | "invitation";

export function EventWorkspaceNav({ eventId, active }: { eventId: string; active: Step }) {
  const items = [
    { key: "details", label: "Event details", hint: "Couple, date & venues", href: `/admin/events/${eventId}`, step: "01" },
    { key: "invitation", label: "Invitation studio", hint: "Design & guest content", href: `/admin/events/${eventId}/invitation`, step: "02" },
  ] as const;

  return (
    <nav aria-label="Event workspace" className="mb-7 rounded-2xl border border-[#eee7ee] bg-white p-2 shadow-sm">
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const selected = active === item.key;
          return (
            <Link key={item.key} href={item.href} aria-current={selected ? "step" : undefined}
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
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#f0eaf0] px-3 pt-3 text-xs text-[#aa9daa]">
        <span className="font-semibold text-[#765179]">Next steps</span>
        <span>03 Preview</span><span>04 Publish</span><span>05 Guest RSVPs</span>
        <span className="ml-auto">Coming in the next stages</span>
      </div>
    </nav>
  );
}
