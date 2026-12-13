"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const themes = [
  { id: "royal", label: "Royal Plum" },
  { id: "ivory", label: "Classic Ivory" },
  { id: "emerald", label: "Emerald Night" },
  { id: "chitenge", label: "Chitenge Bold" },
  { id: "blush", label: "Blush Romance" },
  { id: "sage", label: "Garden Sage" },
];

export function OnboardingForm({ inviteToken, selectedPackage }: { inviteToken: string | null; selectedPackage?: string | null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(Boolean(inviteToken));
  const [error, setError] = useState("");
  const [coupleName, setCoupleName] = useState("");

  const [partnerOne, setPartnerOne] = useState("");
  const [partnerTwo, setPartnerTwo] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [theme, setTheme] = useState("ivory");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!inviteToken) return;
    (async () => {
      try {
        const response = await fetch(`/api/public/couples/invites/${inviteToken}`);
        const data = await response.json();
        if (!response.ok) { setError(data.error || "This invitation link is no longer valid."); return; }
        setCoupleName(data.coupleName);
      } catch { setError("This invitation link is no longer valid."); }
      finally { setLoading(false); }
    })();
  }, [inviteToken]);

  async function join() {
    setSubmitting(true); setError("");
    try {
      const response = await fetch("/api/public/couples/join", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: inviteToken }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not join this wedding account.");
      router.replace("/couple");
      router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not join this wedding account."); setSubmitting(false); }
  }

  async function create() {
    setSubmitting(true); setError("");
    try {
      const response = await fetch("/api/public/couples/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerOne, partnerTwo, eventDate, theme }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create your wedding.");
      router.replace(selectedPackage ? `/couple?package=${selectedPackage}` : "/couple");
      router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not create your wedding."); setSubmitting(false); }
  }

  const shell = (children: React.ReactNode) => (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f0ec] px-5 py-12 font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <div className="relative w-full max-w-md rounded-[2rem] border border-white/70 bg-white/85 p-8 shadow-[0_30px_100px_rgba(45,20,49,0.12)] backdrop-blur-xl sm:p-10">
        {children}
      </div>
    </main>
  );

  if (loading) return shell(<p className="text-sm text-[#887a88]">Loading your invitation…</p>);

  if (inviteToken) {
    return shell(
      <>
        <p className="text-sm font-semibold text-[#8a638b]">WELCOME</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Join {coupleName || "this wedding"}</h1>
        <p className="mt-3 text-sm leading-6 text-[#806f80]">You&apos;ll get full access to manage guests, invitations, payments and check-in alongside your partner.</p>
        {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <button onClick={join} disabled={submitting || !coupleName} className="mt-6 h-12 w-full rounded-xl bg-[#512653] px-5 text-sm font-semibold text-white hover:bg-[#67376a] disabled:opacity-60">{submitting ? "Joining…" : "Accept and join"}</button>
      </>
    );
  }

  return shell(
    <>
      <p className="text-sm font-semibold text-[#8a638b]">YOUR WEDDING</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Tell us about your day</h1>
      <p className="mt-3 text-sm leading-6 text-[#806f80]">You can change all of this later.</p>
      {selectedPackage && (
        <p className="mt-3 rounded-xl border border-[#eadfea] bg-[#faf6fa] px-4 py-3 text-sm text-[#765179]">
          You selected the <strong className="capitalize">{selectedPackage}</strong> package. You can preview your invitation for free first — you&apos;ll only pay when you&apos;re ready to publish it.
        </p>
      )}
      <div className="mt-6 space-y-4">
        <div>
          <label className="mb-2 block text-sm font-semibold">Partner one</label>
          <input value={partnerOne} onChange={(e) => setPartnerOne(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" placeholder="First partner's name" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold">Partner two</label>
          <input value={partnerTwo} onChange={(e) => setPartnerTwo(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" placeholder="Second partner's name" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold">Wedding date</label>
          <input type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold">Invitation design</label>
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10">
            {themes.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button onClick={create} disabled={submitting || !partnerOne.trim() || !partnerTwo.trim() || !eventDate} className="mt-6 h-12 w-full rounded-xl bg-[#512653] px-5 text-sm font-semibold text-white hover:bg-[#67376a] disabled:opacity-60">{submitting ? "Creating…" : "Create my wedding"}</button>
    </>
  );
}
