"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setError(result.error.message || "We couldn't sign you in. Check your details and try again.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#49334b]">Email address</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@yourcompany.com" className="h-13 w-full rounded-xl border border-[#e8dfe7] bg-white px-4 text-sm outline-none transition placeholder:text-[#b5a8b4] focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" />
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="password" className="block text-sm font-semibold text-[#49334b]">Password</label>
        </div>
        <div className="relative">
          <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="h-13 w-full rounded-xl border border-[#e8dfe7] bg-white px-4 pr-20 text-sm outline-none transition placeholder:text-[#b5a8b4] focus:border-[#86578a] focus:ring-4 focus:ring-[#86578a]/10" />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 text-xs font-semibold text-[#765179] hover:text-[#512653]">{showPassword ? "Hide" : "Show"}</button>
        </div>
      </div>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={loading} className="flex h-13 w-full items-center justify-center rounded-xl bg-[#512653] px-5 text-sm font-semibold text-white shadow-lg shadow-[#512653]/15 transition hover:bg-[#67376a] disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? "Signing you in…" : "Sign in to dashboard"}
      </button>
      <p className="text-center text-xs text-[#9a8b99]">New couple? <a href="/register" className="font-semibold text-[#765179] underline underline-offset-4">Create an account</a></p>
    </form>
  );
}
