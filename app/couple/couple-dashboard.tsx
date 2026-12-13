"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EventBilling } from "./event-billing";
import { WeddingProgress } from "./wedding-progress";

const ALLOWED_PACKAGES = new Set(["basic", "standard", "premium"]);

type EventRow = {
  id: string;
  slug: string;
  title: string | null;
  partnerOne: string;
  partnerTwo: string;
  eventDate: string;
  status: string;
  packageTier: string;
  guestCount: number;
  rsvpCount: number;
  rsvpAccepted: number;
  rsvpDeclined: number;
};

const links = [
  { label: "Event details", suffix: "" },
  { label: "Invitation design", suffix: "/invitation" },
  { label: "Guests & RSVPs", suffix: "/guests" },
  { label: "Check-in", suffix: "/checkin" },
  { label: "Preview — free, before you pay", suffix: "/preview" },
];

export function CoupleDashboard() {
  const searchParams = useSearchParams();
  const requestedPackage = searchParams.get("package") || "";
  const preselectedPackage = ALLOWED_PACKAGES.has(requestedPackage) ? requestedPackage : null;
  const [events, setEvents] = useState<EventRow[] | null>(null);
  const [error, setError] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSending, setInviteSending] = useState(false);
  const [inviteNotice, setInviteNotice] = useState("");
  const [inviteError, setInviteError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/events", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load your wedding.");
      setEvents(data.events);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load your wedding."); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function sendInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInviteSending(true); setInviteNotice(""); setInviteError("");
    try {
      const response = await fetch("/api/couple/invite", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: inviteEmail }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send the invite.");
      setInviteNotice(`Invite sent to ${inviteEmail}.`);
      setInviteEmail("");
    } catch (err) { setInviteError(err instanceof Error ? err.message : "Could not send the invite."); }
    finally { setInviteSending(false); }
  }

  if (error) return <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>;
  if (!events) return <p className="text-sm text-[#887a88]">Loading…</p>;

  return (
    <div className="space-y-6">
      {events.map((event) => (
        <div key={event.id} className="rounded-2xl border border-[#e5d8e7] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">{event.partnerOne} &amp; {event.partnerTwo}</h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#b2a4b1]">{event.status}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {links.map((link) => (
              <Link key={link.label} href={`/admin/events/${event.id}${link.suffix}`} className="rounded-xl border border-[#eadfea] px-4 py-2 text-sm font-semibold text-[#765179] hover:bg-[#faf6fa]">{link.label}</Link>
            ))}
          </div>
          <div className="mt-5">
            <WeddingProgress event={event} />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-[#eee7ee] py-4">
              <p className="text-2xl font-semibold text-[#2d1431]">{event.guestCount}</p>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#b2a4b1]">Invited</p>
            </div>
            <div className="rounded-xl border border-[#eee7ee] py-4">
              <p className="text-2xl font-semibold text-emerald-700">{event.rsvpAccepted}</p>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#b2a4b1]">Attending</p>
            </div>
            <div className="rounded-xl border border-[#eee7ee] py-4">
              <p className="text-2xl font-semibold text-[#765179]">{Math.max(event.guestCount - event.rsvpAccepted - event.rsvpDeclined, 0)}</p>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#b2a4b1]">Pending</p>
            </div>
          </div>
          <div className="mt-5">
            <EventBilling invitationId={event.id} packageTier={event.packageTier} preselectedPackage={preselectedPackage} />
          </div>
        </div>
      ))}
      <div className="rounded-2xl border border-[#eee7ee] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Invite your partner</h2>
        <p className="mt-1 text-sm text-[#887a88]">They'll get full access to manage this wedding alongside you.</p>
        <form onSubmit={sendInvite} className="mt-4 flex flex-wrap gap-3">
          <input type="email" required value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="partner@example.com" className="h-11 flex-1 min-w-[220px] rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" />
          <button disabled={inviteSending} className="h-11 rounded-xl bg-[#512653] px-5 text-sm font-semibold text-white hover:bg-[#67376a] disabled:opacity-60">{inviteSending ? "Sending…" : "Send invite"}</button>
        </form>
        {inviteNotice && <p className="mt-3 text-sm text-emerald-700">{inviteNotice}</p>}
        {inviteError && <p className="mt-3 text-sm text-red-700">{inviteError}</p>}
      </div>
    </div>
  );
}
