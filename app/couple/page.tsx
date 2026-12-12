import { redirect } from "next/navigation";
import { requireSession } from "@/app/lib/access";
import { CoupleDashboard } from "./couple-dashboard";
import { AdminSignOut } from "@/app/admin/sign-out";

export const dynamic = "force-dynamic";

export default async function CouplePage() {
  const session = await requireSession();
  if (!session) redirect("/login");
  if (session.role !== "couple") redirect("/admin");
  return (
    <main className="min-h-screen bg-[#f7f4f7] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <header className="border-b border-[#eee7ee] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <div><p className="text-sm font-bold tracking-wide">DIGITAL EVENTS</p><p className="text-xs text-[#988898]">Your wedding workspace</p></div>
          <AdminSignOut />
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-5 py-9 sm:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold tracking-[0.2em] text-[#956d97]">YOUR WEDDING</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back</h1>
          <p className="mt-2 text-sm text-[#887a88]">Manage your invitations, guests, RSVPs, payments and check-in.</p>
        </div>
        <CoupleDashboard />
      </div>
    </main>
  );
}
