"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, CalendarDays, Users, Settings, LogOut,
  ChevronLeft, Menu, X, Heart, Palette, Eye, ClipboardList,
} from "lucide-react";
import { AdminSignOut } from "@/app/admin/sign-out";

export function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const eventMatch = pathname.match(/^\/admin\/events\/([^/]+)/);
  const eventId = eventMatch?.[1];
  const isEventWorkspace = Boolean(eventId && eventId !== "new");

  const primary = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard, active: pathname === "/admin" },
    { label: "Events", href: "/admin/events", icon: CalendarDays, active: pathname === "/admin/events" || pathname === "/admin/events/" },
  ];
  const workspace = isEventWorkspace ? [
    { label: "Event details", href: `/admin/events/${eventId}`, icon: ClipboardList, active: pathname === `/admin/events/${eventId}` },
    { label: "Invitation Studio", href: `/admin/events/${eventId}/invitation`, icon: Palette, active: pathname.includes("/invitation") },
    { label: "Preview", href: `/admin/events/${eventId}/preview`, icon: Eye, active: pathname.includes("/preview") },
    { label: "Guest responses", href: `/admin/events/${eventId}/guests`, icon: Users, active: pathname.includes("/guests") },
  ] : [];

  const nav = (mobile = false) => (
    <>
      <div className="space-y-1">
        <p className={`px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#aa9daa] ${collapsed && !mobile ? "md:hidden" : ""}`}>Workspace</p>
        {primary.map((item) => {
          const Icon = item.icon;
          return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} title={collapsed && !mobile ? item.label : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${item.active ? "bg-[#512653] text-white shadow-sm" : "text-[#725e74] hover:bg-[#f7f0f7]"} `}>
            <Icon size={18} strokeWidth={1.8} /><span className={collapsed && !mobile ? "md:hidden" : ""}>{item.label}</span>
          </Link>;
        })}
      </div>
      {workspace.length > 0 && <div className="mt-7 space-y-1">
        <p className={`px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#aa9daa] ${collapsed && !mobile ? "md:hidden" : ""}`}>Current event</p>
        {workspace.map((item) => {
          const Icon = item.icon;
          return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} title={collapsed && !mobile ? item.label : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${item.active ? "bg-[#f1e8f2] text-[#512653]" : "text-[#806f80] hover:bg-[#faf6fa]"}`}>
            <Icon size={18} strokeWidth={1.8} /><span className={collapsed && !mobile ? "md:hidden" : ""}>{item.label}</span>
          </Link>;
        })}
      </div>}
    </>
  );

  return <>
    <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[#eee7ee] bg-white px-4 py-3 md:hidden">
      <Link href="/admin" className="flex items-center gap-2 font-bold tracking-wide text-[#39203c]"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#512653] text-white"><Heart size={17} /></span><span>DIGITAL EVENTS</span></Link>
      <button type="button" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} onClick={() => setMobileOpen(!mobileOpen)} className="rounded-lg border border-[#eadfea] p-2 text-[#512653]">{mobileOpen ? <X size={20}/> : <Menu size={20}/>}</button>
    </div>
    {mobileOpen && <button aria-label="Close navigation overlay" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/30 md:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-[#eee7ee] bg-white px-4 py-5 transition-transform md:sticky md:top-0 md:z-30 md:h-screen md:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "md:w-[84px]" : "md:w-[252px]"}`}>
      <div className="mb-9 flex items-center justify-between px-2">
        <Link href="/admin" className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#512653] text-white"><Heart size={20}/></span>
          <span className={collapsed ? "md:hidden" : ""}><span className="block text-sm font-extrabold tracking-wide text-[#39203c]">DIGITAL EVENTS</span><span className="mt-0.5 block text-[11px] text-[#a08fa1]">Admin workspace</span></span>
        </Link>
        <button type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="hidden rounded-lg p-2 text-[#927f93] hover:bg-[#f7f0f7] md:block"><ChevronLeft size={17} className={collapsed ? "rotate-180" : ""}/></button>
      </div>
      <nav aria-label="Admin navigation" className="flex-1">{nav()}</nav>
      <div className="border-t border-[#f0eaf0] pt-4">
        <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#806f80]"><Settings size={18}/><span className={collapsed ? "md:hidden" : ""}>Settings</span><span className={`ml-auto text-[10px] text-[#b3a5b3] ${collapsed ? "md:hidden" : ""}`}>Soon</span></div>
        <div className="mt-1 flex items-center gap-3 px-3 py-2"><LogOut size={17} className="text-[#806f80]"/><div className={collapsed ? "md:hidden" : ""}><AdminSignOut/></div></div>
      </div>
    </aside>
    {mobileOpen && <div className="fixed inset-y-0 left-0 z-[60] w-[272px] overflow-y-auto bg-white px-4 py-5 shadow-xl md:hidden"><div className="mb-9 flex items-center justify-between px-2"><Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#512653] text-white"><Heart size={20}/></span><span><span className="block text-sm font-extrabold tracking-wide text-[#39203c]">DIGITAL EVENTS</span><span className="block text-[11px] text-[#a08fa1]">Admin workspace</span></span></Link><button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-lg p-2"><X size={19}/></button></div><nav>{nav(true)}</nav><div className="mt-8 border-t border-[#f0eaf0] pt-4"><AdminSignOut/></div></div>}
  </>;
}
