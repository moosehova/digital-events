"use client";
import { useEffect, useState } from "react";

// Starts blank so server and browser render the same, then ticks every second.
export function useCountdown(iso: string) {
  const [v, setV] = useState<string[] | null>(null);
  useEffect(() => {
    const tick = () => {
      const ms = Math.max(0, new Date(iso).getTime() - Date.now());
      const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      setV([String(d), String(h).padStart(2, "0"), String(m).padStart(2, "0"), String(s).padStart(2, "0")]);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [iso]);
  return v ?? ["--", "--", "--", "--"];
}
