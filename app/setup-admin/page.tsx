import type { Metadata } from "next";
import { SetupAdminForm } from "./setup-form";

export const metadata: Metadata = {
  title: "Initial administrator setup | Digital Events",
  robots: { index: false, follow: false },
};

export default function SetupAdminPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8f0ec] px-5 py-12 font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <div className="w-full max-w-lg rounded-3xl border border-white bg-white p-7 shadow-xl shadow-[#512653]/10 sm:p-10">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#512653] text-xl font-bold text-white">D</div>
        <p className="mt-7 text-xs font-bold tracking-[0.2em] text-[#956d97]">FIRST-TIME SETUP</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Create your administrator account</h1>
        <p className="mt-3 text-sm leading-6 text-[#887a88]">This setup is restricted to the preconfigured administrator email address.</p>
        <div className="mt-6 rounded-xl bg-[#f8f2f8] px-4 py-3 text-sm font-semibold text-[#765179]">moosehova@gmail.com</div>
        <SetupAdminForm />
      </div>
    </main>
  );
}
