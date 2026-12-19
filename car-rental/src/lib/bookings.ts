"use client";

import { useSyncExternalStore } from "react";

/** Demo-only storage of bookings made in this browser. */
export interface StoredBooking {
  ref: string;
  slug: string;
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
}

const KEY = "velora:bookings";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: StoredBooking[] } = { raw: null, value: [] };

function read(): StoredBooking[] {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== cache.raw) {
    try {
      cache = { raw, value: raw ? (JSON.parse(raw) as StoredBooking[]) : [] };
    } catch {
      cache = { raw, value: [] };
    }
  }
  return cache.value;
}

const EMPTY: StoredBooking[] = [];

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useStoredBookings(slug: string) {
  const all = useSyncExternalStore(subscribe, read, () => EMPTY);
  return all.filter((b) => b.slug === slug);
}

export function saveBooking(booking: StoredBooking) {
  const next = [...read(), booking];
  window.localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}
