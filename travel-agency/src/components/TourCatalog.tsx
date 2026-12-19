"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  COUNTRIES,
  DEPARTURE_MONTHS,
  DURATIONS,
  MAX_PRICE,
  MIN_PRICE,
  TOUR_TYPES,
  monthLabel,
  nextDeparture,
  tours,
  type TourType,
} from "@/data/tours";
import { CloseIcon, SearchIcon, SlidersIcon } from "./Icons";
import PriceRange from "./PriceRange";
import TourCard from "./TourCard";

type Sort = "popular" | "price-asc" | "price-desc" | "rating" | "soonest";

const SORTS: { value: Sort; label: string }[] = [
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "soonest", label: "Departing soonest" },
];

const DURATION_IDS = DURATIONS.map((d) => d.id);
type DurationId = (typeof DURATION_IDS)[number];

function parseList<T extends string>(value: string | null, allowed: readonly T[]): T[] {
  if (!value) return [];
  return value.split(",").filter((v): v is T => (allowed as readonly string[]).includes(v));
}

const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export default function TourCatalog() {
  const params = useSearchParams();

  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [countries, setCountries] = useState<string[]>(() => parseList(params.get("country"), COUNTRIES));
  const [types, setTypes] = useState<TourType[]>(() => parseList(params.get("type"), TOUR_TYPES));
  const [months, setMonths] = useState<string[]>(() => parseList(params.get("month"), DEPARTURE_MONTHS));
  const [durations, setDurations] = useState<DurationId[]>(() => parseList(params.get("nights"), DURATION_IDS));
  const [price, setPrice] = useState<[number, number]>(() => [
    Number(params.get("min")) || MIN_PRICE,
    Number(params.get("max")) || MAX_PRICE,
  ]);
  const [sort, setSort] = useState<Sort>(() => {
    const s = params.get("sort");
    return SORTS.some((x) => x.value === s) ? (s as Sort) : "popular";
  });
  const [drawer, setDrawer] = useState(false);

  // Keep the URL shareable without triggering a navigation.
  useEffect(() => {
    const sp = new URLSearchParams();
    if (query) sp.set("q", query);
    if (countries.length) sp.set("country", countries.join(","));
    if (types.length) sp.set("type", types.join(","));
    if (months.length) sp.set("month", months.join(","));
    if (durations.length) sp.set("nights", durations.join(","));
    if (price[0] !== MIN_PRICE) sp.set("min", String(price[0]));
    if (price[1] !== MAX_PRICE) sp.set("max", String(price[1]));
    if (sort !== "popular") sp.set("sort", sort);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [query, countries, types, months, durations, price, sort]);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tours.filter(
      (t) =>
        (!q || `${t.title} ${t.country} ${t.place} ${t.summary}`.toLowerCase().includes(q)) &&
        (!countries.length || countries.includes(t.country)) &&
        (!types.length || types.some((x) => t.types.includes(x))) &&
        (!months.length || t.departures.some((d) => months.includes(d.start.slice(0, 7)))) &&
        (!durations.length || DURATIONS.some((d) => durations.includes(d.id) && d.test(t.nights))) &&
        t.price >= price[0] &&
        t.price <= price[1],
    );
    switch (sort) {
      case "price-asc":
        return list.sort((a, b) => a.price - b.price);
      case "price-desc":
        return list.sort((a, b) => b.price - a.price);
      case "rating":
        return list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      case "soonest":
        return list.sort((a, b) => nextDeparture(a).start.localeCompare(nextDeparture(b).start));
      default:
        return list.sort((a, b) => b.reviews - a.reviews);
    }
  }, [query, countries, types, months, durations, price, sort]);

  const chips = [
    ...countries.map((c) => ({ label: c, remove: () => setCountries((l) => l.filter((x) => x !== c)) })),
    ...types.map((t) => ({ label: t, remove: () => setTypes((l) => l.filter((x) => x !== t)) })),
    ...months.map((m) => ({ label: monthLabel(m), remove: () => setMonths((l) => l.filter((x) => x !== m)) })),
    ...durations.map((d) => ({
      label: DURATIONS.find((x) => x.id === d)!.label,
      remove: () => setDurations((l) => l.filter((x) => x !== d)),
    })),
    ...(price[0] !== MIN_PRICE || price[1] !== MAX_PRICE
      ? [{ label: `$${price[0]} – $${price[1]}`, remove: () => setPrice([MIN_PRICE, MAX_PRICE]) }]
      : []),
  ];

  const reset = () => {
    setQuery("");
    setCountries([]);
    setTypes([]);
    setMonths([]);
    setDurations([]);
    setPrice([MIN_PRICE, MAX_PRICE]);
  };

  const filters = (
    <div className="space-y-7">
      <FilterGroup title="Country">
        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
          {COUNTRIES.map((c) => (
            <label key={c} className="flex cursor-pointer items-center gap-2.5 text-sm text-white/85 hover:text-white">
              <input
                type="checkbox"
                checked={countries.includes(c)}
                onChange={() => setCountries((l) => toggle(l, c))}
                className="h-4 w-4 accent-[#f2b33d]"
              />
              {c}
            </label>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Holiday type">
        <div className="flex flex-wrap gap-2">
          {TOUR_TYPES.map((t) => (
            <Pill key={t} on={types.includes(t)} onClick={() => setTypes((l) => toggle(l, t))}>
              {t}
            </Pill>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Departure month">
        <div className="grid grid-cols-3 gap-2">
          {DEPARTURE_MONTHS.map((m) => (
            <Pill key={m} on={months.includes(m)} onClick={() => setMonths((l) => toggle(l, m))}>
              {monthLabel(m).replace(" 20", " ’")}
            </Pill>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Duration">
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((d) => (
            <Pill key={d.id} on={durations.includes(d.id)} onClick={() => setDurations((l) => toggle(l, d.id))}>
              {d.label}
            </Pill>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Price per person">
        <PriceRange min={MIN_PRICE} max={MAX_PRICE} value={price} onChange={setPrice} />
      </FilterGroup>
    </div>
  );

  return (
    <div>
      {/* Search bar, overlapping the banner */}
      <div className="glass relative z-10 -mt-9 flex items-center gap-3 rounded-2xl p-2 pl-5 shadow-[0_20px_40px_rgba(0,0,0,.35)]">
        <SearchIcon className="flex-none text-white/60" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by country, city or sight, e.g. “Colosseum”"
          aria-label="Search tours"
          className="h-12 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-white/45"
        />
        <button
          type="button"
          onClick={() => setDrawer(true)}
          className="flex h-12 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold lg:hidden"
        >
          <SlidersIcon width={18} height={18} />
          Filters
          {chips.length > 0 && (
            <span className="grid h-5 w-5 place-items-center rounded-full bg-accent-400 text-[11px] font-bold text-ink-950">
              {chips.length}
            </span>
          )}
        </button>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-3xl">Filters</h2>
              {chips.length > 0 && (
                <button type="button" onClick={reset} className="text-sm text-accent-400 hover:underline">
                  Reset all
                </button>
              )}
            </div>
            {filters}
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-white/70" aria-live="polite">
              <b className="text-white">{results.length}</b> {results.length === 1 ? "tour" : "tours"} found
            </p>
            <label className="ml-auto flex items-center gap-2 text-sm text-white/70">
              Sort by
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="rounded-xl border border-white/15 bg-ink-900 px-3 py-2 text-white outline-none focus:border-accent-400"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {chips.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={c.remove}
                  aria-label={`Remove filter ${c.label}`}
                  className="flex items-center gap-1.5 rounded-full bg-accent-400/15 px-3 py-1.5 text-[13px] text-accent-300 hover:bg-accent-400/25"
                >
                  {c.label}
                  <CloseIcon width={13} height={13} />
                </button>
              ))}
            </div>
          )}

          {results.length > 0 ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((t, i) => (
                <TourCard key={t.slug} tour={t} priority={i < 3} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-3xl border border-dashed border-white/20 px-6 py-16 text-center">
              <p className="font-display text-4xl">No tours match these filters</p>
              <p className="mt-2 text-white/60">Try other dates or a wider price range, or leave a request and we will find a trip for you.</p>
              <button
                type="button"
                onClick={reset}
                className="mt-6 rounded-full bg-accent-400 px-6 py-3 text-sm font-bold text-ink-950 hover:bg-accent-300"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88svh] flex-col rounded-t-3xl bg-ink-900">
            <div className="flex items-center border-b border-white/10 px-5 py-4">
              <h2 className="font-display text-3xl">Filters</h2>
              {chips.length > 0 && (
                <button type="button" onClick={reset} className="ml-4 text-sm text-accent-400">
                  Reset all
                </button>
              )}
              <button
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Close filters"
                className="ml-auto grid h-10 w-10 place-items-center rounded-full bg-white/10"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-6">{filters}</div>
            <div className="border-t border-white/10 p-4">
              <button
                type="button"
                onClick={() => setDrawer(false)}
                className="w-full rounded-full bg-accent-400 py-4 font-bold text-ink-950"
              >
                Show {results.length} {results.length === 1 ? "tour" : "tours"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">{title}</legend>
      {children}
    </fieldset>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3.5 py-2 text-[13px] transition-colors ${
        on ? "border-accent-400 bg-accent-400 font-semibold text-ink-950" : "border-white/15 text-white/85 hover:border-white/40"
      }`}
    >
      {children}
    </button>
  );
}
