"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CAR_CLASSES, LOCATIONS } from "@/data/cars";
import { CarIcon, PinIcon, SearchIcon } from "./Icons";

export default function QuickSearch() {
  const router = useRouter();
  const [carClass, setCarClass] = useState("");
  const [location, setLocation] = useState(LOCATIONS[0]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    router.push(carClass ? `/cars?class=${carClass}` : "/cars");
  };

  return (
    <form
      onSubmit={submit}
      className="grid gap-2 rounded-3xl bg-white p-2 shadow-2xl shadow-black/30 sm:grid-cols-[1fr_1fr_auto]"
    >
      <label className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-zinc-50">
        <PinIcon className="shrink-0 text-accent-600" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium text-zinc-500">Pick-up location</span>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full truncate bg-transparent text-sm font-semibold text-ink-950 outline-none"
          >
            {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </span>
      </label>
      <label className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-zinc-50 sm:border-l sm:border-zinc-100">
        <CarIcon className="shrink-0 text-accent-600" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium text-zinc-500">Car class</span>
          <select
            value={carClass}
            onChange={(e) => setCarClass(e.target.value)}
            className="w-full bg-transparent text-sm font-semibold text-ink-950 outline-none"
          >
            <option value="">Any class</option>
            {CAR_CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </span>
      </label>
      <button
        type="submit"
        className="flex items-center justify-center gap-2 rounded-2xl bg-ink-950 px-7 py-4 font-semibold text-white transition hover:bg-ink-800"
      >
        <SearchIcon width={18} height={18} /> Find a car
      </button>
    </form>
  );
}
