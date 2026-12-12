import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createAuth } from "@/app/lib/auth";
import { AdminSignOut } from "./sign-out";

export const dynamic = "force-dynamic";

const items = [
  { label: "Wedding events", detail: "Create and manage celebrations", icon: "✦", href: "/admin/events", active: true },
  { label: "Couples", detail: "Manage couple profiles and details", icon: "♡", active: false },
  { label: "Invitations", detail: "Designs, links and guest access", icon: "▧", active: false },
  { label: "Guest responses", detail: "Track RSVPs and attendance", icon: "✓", active: false },
];

export default async function AdminPage() {
  const auth = createAuth();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const role = (session.user as typeof session.user & { role?: string }).role;
  if (role !== "admin") redirect("/login?error=unauthorised");

  return (
    <main className="min-h-screen bg-[#f7f4f7] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <header className="border-b border-[#eee7ee] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#512653] font-bold text-white">D</div>
            <div><p className="text-sm font-bold tracking-wide">DIGITAL EVENTS</p><p className="text-xs text-[#988898]">Administration</p></div>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-[#806f80] sm:block">{session.user.email}</span>
            <AdminSignOut />
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><p className="text-xs font-bold tracking-[0.2em] text-[#956d97]">CONTROL CENTRE</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Good to have you back.</h1><p className="mt-2 text-sm text-[#887a88]">Here’s your workspace for everything happening across Digital Events.</p></div>
          <div className="rounded-2xl border border-[#eadfea] bg-white px-4 py-3 text-sm text-[#765179]"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" /> Secure admin session</div>
        </div>
        <section className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => {
            const content = <><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5edf5] text-xl text-[#765179]">{item.icon}</div><h2 className="mt-5 font-semibold">{item.label}</h2><p className="mt-1 text-sm text-[#988898]">{item.detail}</p><p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#b2a4b1]">{item.active ? "Open module →" : "Coming next"}</p></>;
            return item.href
              ? <Link key={item.label} href={item.href} className="rounded-2xl border border-[#e5d8e7] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">{content}</Link>
              : <div key={item.label} className="rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm opacity-80">{content}</div>;
          })}
        </section>
        <section className="mt-8 rounded-3xl border border-[#eee7ee] bg-white p-7 shadow-sm sm:p-9">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold tracking-[0.18em] text-[#956d97]">GETTING STARTED</p><h2 className="mt-2 text-xl font-semibold">Your workspace is taking shape</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#887a88]">Event management is now connected to your existing Neon database. Couples, invitations and guest responses will follow in the next stages.</p></div><span className="w-fit rounded-full bg-[#f5edf5] px-3 py-1.5 text-xs font-semibold text-[#765179]">Events module live</span></div>
          <div className="mt-7 grid gap-3 border-t border-[#f0eaf0] pt-6 sm:grid-cols-3"><div><p className="text-sm font-semibold">01 · Events</p><p className="mt-1 text-xs text-[#988898]">Create and organise events</p></div><div><p className="text-sm font-semibold">02 · Invitations</p><p className="mt-1 text-xs text-[#988898]">Prepare and publish invitations</p></div><div><p className="text-sm font-semibold">03 · Guest list</p><p className="mt-1 text-xs text-[#988898]">Manage guests and RSVPs</p></div></div>
        </section>
      </div>
    </main>
  );
}
