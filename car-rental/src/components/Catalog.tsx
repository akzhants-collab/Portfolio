"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BRANDS,
  CAR_CLASSES,
  MAX_PRICE,
  MIN_PRICE,
  cars,
  type CarClass,
  type Transmission,
} from "@/data/cars";
import CarCard from "./CarCard";
import PriceRange from "./PriceRange";
import { SearchIcon, SlidersIcon, XIcon } from "./Icons";

type Sort = "recommended" | "price-asc" | "price-desc" | "rating";

const SORTS: { value: Sort; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

function parseList<T extends string>(value: string | null, allowed: readonly T[]): T[] {
  if (!value) return [];
  return value.split(",").filter((v): v is T => (allowed as readonly string[]).includes(v));
}

export default function Catalog() {
  const params = useSearchParams();

  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [brands, setBrands] = useState<string[]>(() => parseList(params.get("brand"), BRANDS));
  const [classes, setClasses] = useState<CarClass[]>(() => parseList(params.get("class"), CAR_CLASSES));
  const [transmission, setTransmission] = useState<Transmission | "Any">("Any");
  const [price, setPrice] = useState<[number, number]>(() => [
    Number(params.get("min")) || MIN_PRICE,
    Number(params.get("max")) || MAX_PRICE,
  ]);
  const [sort, setSort] = useState<Sort>("recommended");
  const [showFilters, setShowFilters] = useState(false);

  // Keep the URL shareable without triggering a navigation.
  useEffect(() => {
    const sp = new URLSearchParams();
    if (query) sp.set("q", query);
    if (brands.length) sp.set("brand", brands.join(","));
    if (classes.length) sp.set("class", classes.join(","));
    if (price[0] !== MIN_PRICE) sp.set("min", String(price[0]));
    if (price[1] !== MAX_PRICE) sp.set("max", String(price[1]));
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [query, brands, classes, price]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cars.filter(
      (c) =>
        (!q || `${c.brand} ${c.model}`.toLowerCase().includes(q)) &&
        (!brands.length || brands.includes(c.brand)) &&
        (!classes.length || classes.includes(c.carClass)) &&
        (transmission === "Any" || c.transmission === transmission) &&
        c.pricePerDay >= price[0] &&
        c.pricePerDay <= price[1],
    );
    switch (sort) {
      case "price-asc":
        return list.sort((a, b) => a.pricePerDay - b.pricePerDay);
      case "price-desc":
        return list.sort((a, b) => b.pricePerDay - a.pricePerDay);
      case "rating":
        return list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      default:
        return list;
    }
  }, [query, brands, classes, transmission, price, sort]);

  const activeCount =
    brands.length + classes.length + (transmission !== "Any" ? 1 : 0) +
    (price[0] !== MIN_PRICE || price[1] !== MAX_PRICE ? 1 : 0);

  const reset = () => {
    setQuery("");
    setBrands([]);
    setClasses([]);
    setTransmission("Any");
    setPrice([MIN_PRICE, MAX_PRICE]);
  };

  const toggle = <T,>(list: T[], value: T) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const filters = (
    <div className="space-y-8">
      <section>
        <h3 className="text-sm font-semibold text-ink-950">Class</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {CAR_CLASSES.map((c) => {
            const on = classes.includes(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => setClasses((l) => toggle(l, c))}
                aria-pressed={on}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  on ? "border-ink-950 bg-ink-950 text-white" : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-ink-950">Price per day</h3>
        <PriceRange min={MIN_PRICE} max={MAX_PRICE} value={price} onChange={setPrice} />
      </section>

      <section>
        <h3 className="text-sm font-semibold text-ink-950">Brand</h3>
        <ul className="mt-3 space-y-1">
          {BRANDS.map((b) => {
            const count = cars.filter((c) => c.brand === b).length;
            return (
              <li key={b}>
                <label className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100">
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={brands.includes(b)}
                      onChange={() => setBrands((l) => toggle(l, b))}
                      className="h-4 w-4 rounded border-zinc-300 accent-ink-950"
                    />
                    {b}
                  </span>
                  <span className="text-xs text-zinc-400">{count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-semibold text-ink-950">Transmission</h3>
        <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 p-1">
          {(["Any", "Automatic", "Manual"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTransmission(t)}
              className={`rounded-lg py-1.5 text-sm font-medium transition ${
                transmission === t ? "bg-white text-ink-950 shadow-sm" : "text-zinc-500 hover:text-ink-950"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      {activeCount > 0 && (
        <button type="button" onClick={reset} className="text-sm font-semibold text-accent-600 hover:underline">
          Reset all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-3xl border border-zinc-200 bg-white p-6">{filters}</div>
      </aside>

      {/* Drawer (mobile) */}
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setShowFilters(false)} />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white">
            <div className="flex items-center justify-between border-b border-zinc-200 p-4">
              <h2 className="font-display text-lg font-semibold">Filters</h2>
              <button type="button" onClick={() => setShowFilters(false)} aria-label="Close filters" className="p-1">
                <XIcon />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filters}</div>
            <div className="border-t border-zinc-200 p-4">
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="w-full rounded-full bg-ink-950 py-3 font-semibold text-white"
              >
                Show {results.length} {results.length === 1 ? "car" : "cars"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search cars</span>
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by brand or model"
              className="w-full rounded-full border border-zinc-200 bg-white py-3 pl-12 pr-4 text-sm outline-none transition focus:border-ink-950"
            />
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setShowFilters(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-3 text-sm font-medium lg:hidden"
            >
              <SlidersIcon width={16} height={16} /> Filters
              {activeCount > 0 && (
                <span className="grid h-5 w-5 place-items-center rounded-full bg-accent-400 text-xs font-bold text-ink-950">
                  {activeCount}
                </span>
              )}
            </button>
            <label className="flex-1 sm:flex-none">
              <span className="sr-only">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="w-full rounded-full border border-zinc-200 bg-white px-4 py-3 text-sm font-medium outline-none focus:border-ink-950"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <p className="mt-5 text-sm text-zinc-500" aria-live="polite">
          <span className="font-semibold text-ink-950">{results.length}</span>{" "}
          {results.length === 1 ? "car" : "cars"} available
        </p>

        {results.length > 0 ? (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((car, i) => (
              <CarCard key={car.slug} car={car} priority={i < 3} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold text-ink-950">No cars match these filters</p>
            <p className="mt-2 text-sm text-zinc-500">Try widening the price range or removing a brand.</p>
            <button
              type="button"
              onClick={reset}
              className="mt-6 rounded-full bg-ink-950 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
