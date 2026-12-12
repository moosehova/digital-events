"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import jsQR from "jsqr";

type Guest = {
  id: string; fullName: string; maxGuests: number; checkinToken: string;
  checkedInAt: string | null; checkedInSeats: number | null; checkedInBy: string | null;
  response: string | null; guestCount: number | null;
};
type Totals = { totalGuests: number; expectedSeats: number; checkedInGuests: number; checkedInSeats: number };
type Data = { event: { id: string; slug: string; status: string; packageTier: string }; guests: Guest[]; totals: Totals };

function timeOf(value: string) {
  return new Intl.DateTimeFormat("en-ZM", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Lusaka" }).format(new Date(value));
}

export function CheckinConsole({ eventId }: { eventId: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [gateError, setGateError] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const [qrFor, setQrFor] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastScan = useRef<{ token: string; at: number } | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setGateError("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}/checkin`, { cache: "no-store" });
      const result = await response.json();
      if (response.status === 403) { setGateError(result.error || "This is a Premium feature."); setData(null); return; }
      if (!response.ok) throw new Error(result.error || "Could not load check-in data.");
      setData(result);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load check-in data."); }
    finally { setLoading(false); }
  }, [eventId]);
  useEffect(() => { void load(); }, [load]);

  const stopScanner = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  }, []);
  useEffect(() => () => stopScanner(), [stopScanner]);

  async function submitToken(token: string) {
    const now = Date.now();
    if (lastScan.current && lastScan.current.token === token && now - lastScan.current.at < 4000) return;
    lastScan.current = { token, at: now };
    setError(""); setMessage("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}/checkin`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "scan", token }),
      });
      const result = await response.json();
      if (response.status === 409 && result.duplicate) {
        setError(`${result.guest?.fullName ?? "Guest"} already checked in${result.guest?.checkedInAt ? ` at ${timeOf(result.guest.checkedInAt)}` : ""}.`);
      } else if (!response.ok) {
        setError(result.error || "Could not check in this guest.");
      } else {
        setMessage(`${result.guest.fullName} checked in (${result.guest.checkedInSeats} seat${result.guest.checkedInSeats === 1 ? "" : "s"}).`);
      }
      await load();
    } catch { setError("Could not reach the server. Try again."); }
  }

  async function startScanner() {
    setError(""); setMessage("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setScanning(true);
      const tick = () => {
        const video = videoRef.current, canvas = canvasRef.current;
        if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth; canvas.height = video.videoHeight;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(image.data, image.width, image.height);
            if (code?.data) {
              const [slug, token] = code.data.split(":");
              if (slug === data?.event.slug && token) void submitToken(token);
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch { setError("Could not access the camera. Check permissions, or use guest search below."); }
  }

  async function manualCheckIn(guestId: string) {
    setError(""); setMessage("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}/checkin`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "manual", guestId }),
      });
      const result = await response.json();
      if (response.status === 409 && result.duplicate) setError(`${result.guest?.fullName ?? "Guest"} already checked in.`);
      else if (!response.ok) setError(result.error || "Could not check in this guest.");
      else setMessage(`${result.guest.fullName} checked in (${result.guest.checkedInSeats} seat${result.guest.checkedInSeats === 1 ? "" : "s"}).`);
      await load();
    } catch { setError("Could not reach the server. Try again."); }
  }

  async function undoCheckIn(guestId: string) {
    setError(""); setMessage("");
    try {
      const response = await fetch(`/api/admin/events/${eventId}/checkin`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "reverse", guestId, reason: "Corrected by staff" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not undo this check-in.");
      setMessage("Check-in undone."); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not undo this check-in."); }
  }

  async function showQr(guest: Guest) {
    if (!data) return;
    const dataUrl = await QRCode.toDataURL(`${data.event.slug}:${guest.checkinToken}`, { width: 260, margin: 1 });
    setQrDataUrl(dataUrl); setQrFor(guest.id);
  }

  if (loading) return <main className="min-h-screen bg-[#f8f6f8] p-8 text-center text-sm text-[#887a88]">Loading check-in…</main>;

  if (gateError) {
    return <main className="min-h-screen bg-[#f8f6f8] p-8">
      <div className="mx-auto max-w-xl rounded-2xl border border-[#eee7ee] bg-white p-7 text-center shadow-sm">
        <p className="mb-2 text-lg font-semibold">QR check-in</p>
        <p className="text-sm text-[#887a88]">{gateError}</p>
        <Link href={`/admin/events/${eventId}`} className="mt-4 inline-block rounded-xl bg-[#512653] px-4 py-2.5 text-sm font-semibold text-white">Open event details</Link>
      </div>
    </main>;
  }
  if (!data) return null;

  const matches = data.guests.filter((g) => g.fullName.toLowerCase().includes(search.trim().toLowerCase()));

  return <main className="min-h-screen bg-[#f8f6f8] font-['Manrope',system-ui,sans-serif] text-[#2d1431]">
    <div className="mx-auto max-w-5xl px-5 py-7 sm:px-8 sm:py-9">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#956d97]">Premium feature</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">QR check-in</h1>
      {data.event.status !== "published" && <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">This event isn't published yet — publish it before guests can check in at the door.</p>}

      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-xs text-[#887a88]">Invited guests</p><p className="mt-1 text-xl font-semibold">{data.totals.totalGuests}</p></div>
        <div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-xs text-[#887a88]">Expected seats</p><p className="mt-1 text-xl font-semibold">{data.totals.expectedSeats}</p></div>
        <div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-xs text-[#887a88]">Checked in</p><p className="mt-1 text-xl font-semibold">{data.totals.checkedInGuests}</p></div>
        <div className="rounded-xl bg-white p-4 shadow-sm"><p className="text-xs text-[#887a88]">Seats arrived</p><p className="mt-1 text-xl font-semibold">{data.totals.checkedInSeats}</p></div>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">{message}</p>}

      <section className="mt-6 rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Scan at the door</h2>
        <p className="mt-1 text-sm text-[#887a88]">Point the camera at a guest's QR code. Use guest search below if the camera isn't available.</p>
        <div className="mt-3 overflow-hidden rounded-xl bg-black" style={{ aspectRatio: "4/3", maxWidth: 420 }}>
          <video ref={videoRef} muted playsInline className="h-full w-full object-cover" style={{ display: scanning ? "block" : "none" }} />
          {!scanning && <div className="flex h-full items-center justify-center text-sm text-white/60">Camera off</div>}
        </div>
        <canvas ref={canvasRef} className="hidden" />
        <div className="mt-3 flex gap-2">
          {!scanning
            ? <button type="button" onClick={startScanner} className="rounded-xl bg-[#512653] px-4 py-2.5 text-sm font-semibold text-white">Start scanner</button>
            : <button type="button" onClick={stopScanner} className="rounded-xl border border-[#e8dfe8] px-4 py-2.5 text-sm font-semibold text-[#765179]">Stop scanner</button>}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Guest search</h2>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search guest by name..." className="mt-3 w-full rounded-xl border border-[#eadfea] px-3 py-3 text-sm outline-none focus:border-[#956d97]" />
        <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
          {matches.map((g) => <div key={g.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#faf7fa] px-3 py-2.5">
            <div><p className="text-sm font-semibold">{g.fullName}</p><p className="text-xs text-[#988898]">{g.checkedInAt ? `Checked in ${timeOf(g.checkedInAt)} · ${g.checkedInSeats} seat(s)` : `Allowance ${g.maxGuests}`}</p></div>
            {g.checkedInAt
              ? <button type="button" onClick={() => undoCheckIn(g.id)} className="rounded-lg border border-[#e8dfe8] px-3 py-1.5 text-xs font-semibold text-[#765179]">Undo</button>
              : <button type="button" onClick={() => manualCheckIn(g.id)} className="rounded-lg bg-[#512653] px-3 py-1.5 text-xs font-semibold text-white">Check in</button>}
          </div>)}
          {!matches.length && <p className="py-4 text-center text-sm text-[#988898]">No guests match.</p>}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Guest QR codes</h2>
        <p className="mt-1 text-sm text-[#887a88]">Generate a guest's QR code to share or print ahead of the event.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {data.guests.map((g) => <button key={g.id} type="button" onClick={() => showQr(g)} className="rounded-full bg-[#f3edf3] px-3 py-1.5 text-xs font-semibold text-[#765179]">{g.fullName}</button>)}
        </div>
        {qrFor && qrDataUrl && <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-[#eee7ee] p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="Guest check-in QR code" width={200} height={200} />
          <a href={qrDataUrl} download={`checkin-${qrFor}.png`} className="text-xs font-semibold text-[#765179] underline">Download</a>
        </div>}
      </section>

      <section className="mt-6 overflow-x-auto rounded-2xl border border-[#eee7ee] bg-white p-5 shadow-sm">
        <h2 className="font-semibold">Attendance</h2>
        <table className="mt-3 w-full min-w-[560px] text-left text-sm">
          <thead className="bg-[#faf7fa] text-xs uppercase tracking-wide text-[#988898]"><tr><th className="px-3 py-2">Guest</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Seats</th><th className="px-3 py-2">By</th><th className="px-3 py-2" /></tr></thead>
          <tbody className="divide-y divide-[#f2edf2]">{data.guests.map((g) => <tr key={g.id}>
            <td className="px-3 py-2.5 font-semibold">{g.fullName}</td>
            <td className="px-3 py-2.5">{g.checkedInAt ? <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">Arrived {timeOf(g.checkedInAt)}</span> : <span className="rounded-full bg-[#f3edf3] px-2.5 py-1 text-xs font-semibold text-[#765179]">Not arrived</span>}</td>
            <td className="px-3 py-2.5">{g.checkedInSeats ?? "—"}</td>
            <td className="px-3 py-2.5 text-xs text-[#988898]">{g.checkedInBy ?? "—"}</td>
            <td className="px-3 py-2.5 text-right">{g.checkedInAt && <button type="button" onClick={() => undoCheckIn(g.id)} className="text-xs font-semibold text-[#765179] underline">Undo</button>}</td>
          </tr>)}</tbody>
        </table>
      </section>
    </div>
  </main>;
}
