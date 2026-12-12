import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin sign in | Digital Events",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8f0ec] px-5 py-12 font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
      <div aria-hidden className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#e8d4e8] blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#f0d9ce] blur-3xl" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 shadow-[0_30px_100px_rgba(45,20,49,0.12)] backdrop-blur-xl md:grid-cols-[1.02fr_0.98fr]">
        <section className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-[#512653] p-12 text-white md:flex">
          <div aria-hidden className="absolute -right-24 top-20 h-80 w-80 rounded-full border border-white/15" />
          <div aria-hidden className="absolute -right-12 top-32 h-56 w-56 rounded-full border border-white/15" />
          <div aria-hidden className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#8c5488]/40 blur-2xl" />
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/12 text-xl font-bold">D</div>
            <p className="mt-5 text-sm font-semibold tracking-[0.24em] text-white/65">DIGITAL EVENTS</p>
          </div>
          <div className="relative max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#edc7df]">Your events, beautifully told</p>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-tight">Every detail.<br />In its place.</h1>
            <p className="mt-6 max-w-sm text-base leading-7 text-white/70">A calmer way to create, manage and celebrate unforgettable moments.</p>
            <div className="mt-10 flex items-center gap-3 text-sm text-white/75">
              <span className="h-px w-10 bg-[#edc7df]" />
              The control room for your celebrations
            </div>
          </div>
          <p className="relative text-xs text-white/45">© {new Date().getFullYear()} Digital Events</p>
        </section>
        <section className="flex min-h-[650px] flex-col justify-center px-7 py-12 sm:px-12">
          <div className="mb-12 md:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#512653] text-lg font-bold text-white">D</div>
            <p className="mt-3 text-xs font-bold tracking-[0.2em] text-[#765179]">DIGITAL EVENTS</p>
          </div>
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-8">
              <p className="text-sm font-semibold text-[#8a638b]">ADMINISTRATION</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight">Welcome back</h2>
              <p className="mt-3 text-sm leading-6 text-[#806f80]">Sign in to manage your events and invitations.</p>
            </div>
            <LoginForm />
            <p className="mt-8 text-center text-xs leading-5 text-[#9a8b99]">Authorised administrators only. Access is monitored and protected.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
