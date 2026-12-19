"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/data/destinations";
import { formatDay, type Departure } from "@/data/tours";
import { ArrowRight } from "./Icons";

export default function Departures({
  slug,
  departures,
  nights,
}: {
  slug: string;
  departures: Departure[];
  nights: number;
}) {
  const cheapest = departures.reduce((best, d, i) => (d.price < departures[best].price ? i : best), 0);
  const [selected, setSelected] = useState(cheapest);
  const current = departures[selected];

  return (
    <div>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Departure dates</h2>
      <div className="-mt-3 flex gap-2.5 overflow-x-auto pb-1 pt-3 [scrollbar-width:none] sm:flex-wrap" role="radiogroup" aria-label="Departure date">
        {departures.map((d, i) => {
          const on = i === selected;
          return (
            <button
              key={d.start}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setSelected(i)}
              className={`relative min-w-[124px] flex-none rounded-2xl border px-4 py-3 text-left text-[13px] transition-colors ${
                on ? "border-2 border-accent-400 bg-accent-400/15" : "border-white/20 bg-black/35 hover:border-white/50"
              }`}
            >
              {i === cheapest && (
                <span className="absolute -top-2.5 right-3 rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-bold text-ink-950">
                  Best price
                </span>
              )}
              <b className="block text-base">{formatDay(d.start)}</b>
              <span className="text-white/75">
                {formatDay(d.start)} – {formatDay(d.start, nights)}
              </span>
              <span className="mt-0.5 block font-semibold text-accent-400">{formatPrice(d.price)}</span>
            </button>
          );
        })}
      </div>
      <p className={`mt-3 text-[13px] ${current.seatsLeft <= 4 ? "text-red-300" : "text-white/65"}`}>
        {current.seatsLeft <= 4 ? `Only ${current.seatsLeft} seats left` : `${current.seatsLeft} seats left`} on this date
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Link
          href={`/tours/${slug}/book?date=${current.start}`}
          scroll={false}
          className="group flex items-center gap-2 rounded-full bg-accent-400 px-7 py-4 text-sm font-bold text-ink-950 transition-colors hover:bg-accent-300"
        >
          Book this tour
          <ArrowRight width={18} height={18} className="transition-transform group-hover:translate-x-1" />
        </Link>
        <Link
          href={`/request?tour=${slug}`}
          className="rounded-full border-[1.5px] border-white/70 px-6 py-[15px] text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors hover:bg-white hover:text-ink-950"
        >
          Leave a request
        </Link>
        <div className="ml-2">
          <p className="text-xs text-white/60">per person, {formatDay(current.start)}</p>
          <p key={current.start} className="rise text-[30px] font-bold leading-tight">
            {formatPrice(current.price)}
          </p>
        </div>
      </div>
    </div>
  );
}
