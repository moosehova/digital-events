"use client";

import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

export function RegisterForm() {
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite") || "";
  const requestedPackage = searchParams.get("package") || "";
  const selectedPackage = ["basic", "standard", "premium"].includes(requestedPackage) ? requestedPackage : "";

  const [inviteCoupleName, setInviteCoupleName] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!inviteToken) return;
    (async () => {
      try {
        const response = await fetch(`/api/public/couples/invites/${inviteToken}`);
        const data = await response.json();
        if (!response.ok) { setInviteError(data.error || "This invitation link is no longer valid."); return; }
        setInviteCoupleName(data.coupleName);
        setEmail(data.email);
      } catch { setInviteError("This invitation link is no longer valid."); }
    })();
  }, [inviteToken]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 12) { setError("Use a password with at least 12 characters."); return; }
    if (password !== confirm) { setError("The passwords do not match."); return; }
    setLoading(true);
    try {
      const callbackParams = new URLSearchParams();
      if (inviteToken) callbackParams.set("invite", inviteToken);
      if (selectedPackage) callbackParams.set("package", selectedPackage);
      const query = callbackParams.toString();
      const callbackURL = query ? `/couple/onboarding?${query}` : "/couple/onboarding";
      const result = await authClient.signUp.email({ name, email, password, callbackURL });
      if (result.error) { setError(result.error.message || "We couldn't create your account."); return; }
      setSent(true);
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-5 text-sm leading-6 text-emerald-800">
        <p className="font-semibold">Check your email</p>
        <p className="mt-1">We sent a verification link to <strong>{email}</strong>. Click it to confirm your address and sign in.</p>
        {selectedPackage && <p className="mt-1">Your <strong className="capitalize">{selectedPackage}</strong> package selection will be waiting for you.</p>}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {selectedPackage && (
        <p className="rounded-xl border border-[#eadfea] bg-[#faf6fa] px-4 py-3 text-sm text-[#765179]">
          You&apos;re signing up for the <strong className="capitalize">{selectedPackage}</strong> package. You&apos;ll pay for it securely after creating your wedding.
        </p>
      )}
      {inviteToken && (
        inviteError
          ? <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{inviteError}</p>
          : inviteCoupleName && <p className="rounded-xl border border-[#eadfea] bg-[#faf6fa] px-4 py-3 text-sm text-[#765179]">You&apos;re joining <strong>{inviteCoupleName}</strong>&apos;s wedding as a co-owner.</p>
      )}
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-semibold">Your name</label>
        <input id="name" required value={name} onChange={(e) => setName(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" placeholder="Your full name" />
      </div>
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-semibold">Email address</label>
        <input id="email" type="email" autoComplete="username" required readOnly={Boolean(inviteToken)} value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10 read-only:bg-[#f7f4f7]" placeholder="you@example.com" />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-semibold">Create password</label>
        <input id="password" type="password" autoComplete="new-password" required minLength={12} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" placeholder="At least 12 characters" />
      </div>
      <div>
        <label htmlFor="confirm" className="mb-2 block text-sm font-semibold">Confirm password</label>
        <input id="confirm" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" placeholder="Enter the password again" />
      </div>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button disabled={loading} className="h-12 w-full rounded-xl bg-[#512653] px-5 text-sm font-semibold text-white hover:bg-[#67376a] disabled:opacity-60">{loading ? "Creating your account…" : "Create account"}</button>
      <p className="text-center text-xs text-[#9a8b99]">Already have an account? <a href="/login" className="font-semibold text-[#765179] underline underline-offset-4">Sign in</a></p>
    </form>
  );
}
