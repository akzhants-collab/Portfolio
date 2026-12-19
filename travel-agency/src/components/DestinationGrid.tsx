"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { destinationFacts, destinations, formatPrice } from "@/data/destinations";
import { ArrowRight, PlaneIcon } from "./Icons";

const SEASONS = [
  { id: "all", label: "All year", months: [] as number[] },
  { id: "winter", label: "Winter", months: [12, 1, 2] },
  { id: "spring", label: "Spring", months: [3, 4, 5] },
  { id: "summer", label: "Summer", months: [6, 7, 8] },
  { id: "autumn", label: "Autumn", months: [9, 10, 11] },
];

// Tile widths on a 12-column grid, so the rows alternate wide and narrow tiles.
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"];

export default function DestinationGrid() {
  const [season, setSeason] = useState("all");
  const months = SEASONS.find((s) => s.id === season)!.months;
  const fits = (slug: string) => !months.length || destinationFacts[slug].bestMonths.some((m) => months.includes(m));
  const count = destinations.filter((d) => fits(d.slug)).length;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-sm text-white/65">Best season:</span>
        {SEASONS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={season === s.id}
            onClick={() => setSeason(s.id)}
            className={`rounded-full border px-4 py-2 text-[13px] transition-colors ${
              season === s.id ? "border-accent-400 bg-accent-400 font-semibold text-ink-950" : "border-white/15 hover:border-white/40"
            }`}
          >
            {s.label}
          </button>
        ))}
        <span className="ml-auto text-sm text-white/60" aria-live="polite">
          {months.length ? `${count} of ${destinations.length} are at their best` : `${destinations.length} destinations`}
        </span>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-12">
        {destinations.map((d, i) => {
          const f = destinationFacts[d.slug];
          const on = fits(d.slug);
          return (
            <article
              key={d.slug}
              className={`group relative h-[440px] overflow-hidden rounded-3xl transition-[opacity,filter] duration-500 ${SPANS[i % 4]} ${
                on ? "" : "opacity-35 grayscale"
              }`}
            >
              <Image
                src={d.image.replace("w=2400", "w=1400")}
                alt={`${d.place}, ${d.country}`}
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.88)_0%,rgba(0,0,0,.2)_55%,rgba(0,0,0,.15)_100%)]" />
              <span className="absolute left-6 top-5 font-display text-6xl text-white/25">{String(i + 1).padStart(2, "0")}</span>
              {on && months.length > 0 && (
                <span className="absolute right-5 top-5 rounded-full bg-emerald-400 px-3 py-1 text-xs font-bold text-ink-950">
                  Best time
                </span>
              )}
              <div className="absolute inset-x-6 bottom-6">
                <p className="text-sm text-white/80">
                  {d.country} · {d.place}
                </p>
                <h2 className="font-display text-[52px] leading-[0.95]">{d.title}</h2>
                <div className="mt-3 flex flex-wrap gap-2 text-[12px]">
                  <span className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">☀ {f.bestTime}</span>
                  <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">
                    <PlaneIcon width={13} height={13} /> {f.flight}
                  </span>
                  <span className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">{f.climate}</span>
                </div>
                <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 group-focus-within:grid-rows-[1fr] group-hover:grid-rows-[1fr]">
                  <div className="overflow-hidden">
                    <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80">{d.description}</p>
                    <p className="mt-2 text-xs text-white/60">Must see: {f.highlights.join(" · ")}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/tours/${d.slug}`}
                    className="flex items-center gap-2 rounded-full bg-accent-400 px-5 py-3 text-sm font-bold text-ink-950 hover:bg-accent-300"
                  >
                    View tour <ArrowRight width={16} height={16} />
                  </Link>
                  <span className="text-sm text-white/80">
                    {d.nights} nights from <b className="text-white">{formatPrice(d.price)}</b>
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
