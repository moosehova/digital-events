"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/lib/auth-client";

export function AdminSignOut() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function signOut() {
    setLoading(true);
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }
  return <button onClick={signOut} disabled={loading} className="rounded-xl border border-[#e8dfe7] px-4 py-2 text-sm font-semibold text-[#765179] transition hover:bg-[#f8f2f8] disabled:opacity-50">{loading ? "Signing out…" : "Sign out"}</button>;
}
