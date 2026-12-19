"use client";

import { useEffect, useState } from "react";

/** Time left until the end of this week (Sunday 23:59:59, local time). */
function untilSunday(now: Date) {
  const end = new Date(now);
  end.setDate(now.getDate() + ((7 - now.getDay()) % 7));
  end.setHours(23, 59, 59, 999);
  return Math.max(0, end.getTime() - now.getTime());
}

export default function DealCountdown() {
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setMs(untilSunday(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const s = ms === null ? null : Math.floor(ms / 1000);
  const parts = [
    ["days", s === null ? null : Math.floor(s / 86400)],
    ["hours", s === null ? null : Math.floor(s / 3600) % 24],
    ["min", s === null ? null : Math.floor(s / 60) % 60],
    ["sec", s === null ? null : s % 60],
  ] as const;

  return (
    <div className="flex gap-2.5" role="timer" aria-label="Time left for this week's deals">
      {parts.map(([label, v]) => (
        <div key={label} className="glass w-[72px] rounded-2xl py-3 text-center sm:w-20">
          <p className="font-display text-4xl leading-none tabular-nums sm:text-5xl">{v === null ? "--" : String(v).padStart(2, "0")}</p>
          <p className="mt-1 text-[11px] uppercase tracking-wider text-white/60">{label}</p>
        </div>
      ))}
    </div>
  );
}
