"use client";

import { useState } from "react";
import { addDays, startOfDay, toKey } from "@/lib/dates";
import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MAX_MONTHS_AHEAD = 6;

interface Props {
  today: Date;
  booked: Set<string>;
  start: Date | null;
  end: Date | null;
  onSelect: (date: Date) => void;
}

function monthDays(year: number, month: number) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday-first
  const count = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= count; d++) cells.push(new Date(year, month, d));
  return cells;
}

export default function RentalCalendar({ today, booked, start, end, onSelect }: Props) {
  const [offset, setOffset] = useState(0);
  const [hover, setHover] = useState<Date | null>(null);

  const months = [0, 1].map((i) => new Date(today.getFullYear(), today.getMonth() + offset + i, 1));
  const previewEnd = end ?? (start && hover && hover > start ? hover : null);

  return (
    <div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOffset((o) => o - 1)}
          disabled={offset === 0}
          className="grid h-9 w-9 place-items-center rounded-full border border-zinc-200 text-ink-950 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Previous month"
        >
          <ChevronLeftIcon width={18} height={18} />
        </button>
        <div className="flex flex-1 justify-around">
          {months.map((m, i) => (
            <p key={i} className={`font-display font-semibold text-ink-950 ${i === 1 ? "hidden md:block" : ""}`}>
              {m.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </p>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOffset((o) => o + 1)}
          disabled={offset >= MAX_MONTHS_AHEAD}
          className="grid h-9 w-9 place-items-center rounded-full border border-zinc-200 text-ink-950 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Next month"
        >
          <ChevronRightIcon width={18} height={18} />
        </button>
      </div>

      <div className="mt-4 grid gap-8 md:grid-cols-2" onMouseLeave={() => setHover(null)}>
        {months.map((m, mi) => (
          <div key={mi} className={mi === 1 ? "hidden md:block" : ""}>
            <div className="grid grid-cols-7 text-center text-xs font-medium text-zinc-400">
              {WEEKDAYS.map((w) => <span key={w} className="py-2">{w}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-y-1">
              {monthDays(m.getFullYear(), m.getMonth()).map((d, i) => {
                if (!d) return <span key={`e${i}`} />;
                const key = toKey(d);
                const past = d < startOfDay(today);
                const isBooked = booked.has(key);
                const disabled = past || isBooked;
                const isStart = !!start && key === toKey(start);
                const isEnd = !!previewEnd && key === toKey(previewEnd);
                const inRange = !!start && !!previewEnd && d > start && d < previewEnd;
                const isToday = key === toKey(today);
                const label = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

                return (
                  <div
                    key={key}
                    className={`relative flex h-11 items-center justify-center ${
                      inRange || (isStart && previewEnd) || isEnd ? "bg-accent-400/20" : ""
                    } ${isStart && previewEnd ? "rounded-l-full" : ""} ${isEnd ? "rounded-r-full" : ""}`}
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onSelect(d)}
                      onMouseEnter={() => setHover(d)}
                      aria-label={`${label}${isBooked ? ", booked" : ""}`}
                      aria-pressed={isStart || isEnd}
                      className={`h-10 w-10 rounded-full text-sm transition ${
                        isStart || isEnd
                          ? "bg-ink-950 font-semibold text-white"
                          : isBooked
                            ? "booked-stripes cursor-not-allowed text-zinc-400 line-through"
                            : past
                              ? "cursor-not-allowed text-zinc-300"
                              : "text-ink-950 hover:bg-zinc-100"
                      } ${isToday && !isStart && !isEnd ? "ring-1 ring-accent-500" : ""}`}
                    >
                      {d.getDate()}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-500">
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded-full bg-ink-950" /> Selected</li>
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded-full bg-accent-400/30" /> Your rental</li>
        <li className="flex items-center gap-2"><span className="booked-stripes h-4 w-4 rounded-full" /> Booked</li>
        <li className="flex items-center gap-2"><span className="h-4 w-4 rounded-full ring-1 ring-accent-500" /> Today</li>
      </ul>
    </div>
  );
}

export function bookedSet(today: Date, ranges: [number, number][], extra: { start: string; end: string }[]) {
  const set = new Set<string>();
  for (const [a, b] of ranges) {
    for (let i = a; i <= b; i++) set.add(toKey(addDays(today, i)));
  }
  for (const r of extra) {
    const [sy, sm, sd] = r.start.split("-").map(Number);
    const [ey, em, ed] = r.end.split("-").map(Number);
    for (let d = new Date(sy, sm - 1, sd); d <= new Date(ey, em - 1, ed); d = addDays(d, 1)) set.add(toKey(d));
  }
  return set;
}
