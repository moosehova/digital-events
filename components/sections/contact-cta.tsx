"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { comingSoon, site } from "@/lib/site-config";
import { container, serif } from "@/lib/ui";

export function ContactCta() {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", packageName: "I'm not sure yet", eventDate: "", message: "", website: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We couldn't send your request.");
      setStatus("success");
      setForm({ name: "", email: "", phone: "", packageName: "I'm not sure yet", eventDate: "", message: "", website: "" });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  const field = "mt-2 w-full rounded-xl border border-[#eadde5] bg-white px-4 py-3 text-sm text-[#2d1431] outline-none transition placeholder:text-[#a99aa5] focus:border-[#5b2160] focus:ring-2 focus:ring-[#5b2160]/10";
  const label = "block text-sm font-semibold text-[#4a2a4e]";

  return (
    <section id="contact" className="scroll-mt-20 pb-24">
      <div className={container}>
        <div className="relative overflow-hidden rounded-[36px] bg-[#5b2160] px-5 py-14 sm:px-10 sm:py-20">
          <svg aria-hidden className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 text-white/[0.06]" viewBox="0 0 31 21" fill="none" stroke="currentColor" strokeWidth=".8"><circle cx="11" cy="10.5" r="8" /><circle cx="20" cy="10.5" r="8" /></svg>
          <div className="relative mx-auto max-w-3xl">
            <div className="text-center text-white">
              <p className={`${serif} text-xl italic text-[#f3d9df]`}>Ready when you are</p>
              <h2 className={`${serif} mt-3 text-5xl font-medium leading-[1] tracking-[-0.02em] sm:text-7xl`}>Let&apos;s make your <em className="font-medium">invite.</em></h2>
              <p className="mx-auto mt-6 max-w-md text-white/75">Tell us a little about your wedding and the package you have in mind. Our team will get back to you by email.</p>
            </div>

            <form onSubmit={submit} className="mt-10 rounded-[28px] bg-[#fffaf8] p-5 shadow-xl sm:p-8">
              {status === "success" ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#39845b]" />
                  <h3 className={`${serif} mt-4 text-3xl text-[#2d1431]`}>Request received!</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#786a78]">Thank you for contacting Digital Events. Your enquiry has been sent to our team. We&apos;ll reply to the email address you provided.</p>
                  <button type="button" onClick={() => setStatus("idle")} className="mt-6 rounded-full bg-[#5b2160] px-6 py-3 text-sm font-semibold text-white hover:bg-[#45194a]">Send another request</button>
                </div>
              ) : (
                <>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className={label}>Your name *
                      <input required maxLength={120} autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={field} placeholder="Full name" />
                    </label>
                    <label className={label}>Email address *
                      <input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={field} placeholder="you@example.com" />
                    </label>
                    <label className={label}>Phone number
                      <input type="tel" maxLength={40} autoComplete="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={field} placeholder="+260 ..." />
                    </label>
                    <label className={label}>Package you're interested in *
                      <select required value={form.packageName} onChange={e => setForm({ ...form, packageName: e.target.value })} className={field}>
                        <option>I'm not sure yet</option>
                        <option>Basic - K400</option>
                        <option>Standard - K600</option>
                        <option>Premium - K950</option>
                        <option>Custom Package</option>
                      </select>
                    </label>
                    <label className={`${label} sm:col-span-2`}>Wedding date
                      <input type="date" value={form.eventDate} onChange={e => setForm({ ...form, eventDate: e.target.value })} className={field} />
                    </label>
                    <label className={`${label} sm:col-span-2`}>Tell us about what you need *
                      <textarea required maxLength={2000} rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className={`${field} resize-y`} placeholder="Share your wedding plans, preferred features or any questions..." />
                    </label>
                  </div>
                  <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                    <label>Leave this field empty<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} /></label>
                  </div>
                  {status === "error" && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                  <button disabled={status === "sending"} type="submit" className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#5b2160] px-6 text-sm font-semibold text-white transition hover:bg-[#45194a] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                    {status === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending request...</> : <><Mail className="h-4 w-4" /> Send enquiry</>}
                  </button>
                  <p className="mt-4 text-xs text-[#8e7a80]">Your details will only be used to respond to your enquiry. Or email us directly at <a className="font-semibold underline" href={`mailto:${site.email}`}>{site.email}</a>.</p>
                </>
              )}
            </form>
          </div>
        </div>
        <div className="mt-12 text-center">
          <p className="text-sm text-[#8e7a80]">Weddings first. Coming soon:</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {comingSoon.map((item) => <span key={item} className="rounded-full bg-[#fffaf8] px-4 py-2 text-sm font-medium text-[#5b2160] ring-1 ring-[#ecd6db]">{item}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
