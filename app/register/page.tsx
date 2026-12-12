import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Create your account | Digital Events",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f0ec] px-5 py-12 font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <div aria-hidden className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#e8d4e8] blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#f0d9ce] blur-3xl" />
      <div className="relative w-full max-w-md rounded-[2rem] border border-white/70 bg-white/85 p-8 shadow-[0_30px_100px_rgba(45,20,49,0.12)] backdrop-blur-xl sm:p-10">
        <div className="mb-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#512653] text-lg font-bold text-white">D</div>
          <p className="mt-4 text-sm font-semibold text-[#8a638b]">DIGITAL EVENTS</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">Create your account</h1>
          <p className="mt-3 text-sm leading-6 text-[#806f80]">Manage your own wedding — invitations, guests, RSVPs, payments and check-in, all in one place.</p>
        </div>
        <Suspense fallback={null}><RegisterForm /></Suspense>
      </div>
    </main>
  );
}
