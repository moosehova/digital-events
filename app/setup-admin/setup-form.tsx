"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

const ADMIN_EMAIL = "moosehova@gmail.com";

export function SetupAdminForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password.length < 12) {
      setError("Use a password with at least 12 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name,
        email: ADMIN_EMAIL,
        password,
      });
      if (result.error) {
        setError(result.error.message || "Administrator setup could not be completed.");
        return;
      }
      router.replace("/login?setup=complete");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-5">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-semibold">Your name</label>
        <input id="name" required value={name} onChange={e => setName(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" placeholder="Administrator name" />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-semibold">Create password</label>
        <input id="password" type="password" autoComplete="new-password" required minLength={12} value={password} onChange={e => setPassword(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" placeholder="At least 12 characters" />
      </div>
      <div>
        <label htmlFor="confirm" className="mb-2 block text-sm font-semibold">Confirm password</label>
        <input id="confirm" type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} className="h-12 w-full rounded-xl border border-[#e8dfe7] px-4 text-sm outline-none focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" placeholder="Enter the password again" />
      </div>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button disabled={loading} className="h-12 w-full rounded-xl bg-[#512653] px-5 text-sm font-semibold text-white hover:bg-[#67376a] disabled:opacity-60">{loading ? "Creating administrator…" : "Create administrator account"}</button>
      <p className="text-xs leading-5 text-[#988898]">Use a unique password and store it securely. This page is only for initial setup.</p>
    </form>
  );
}
