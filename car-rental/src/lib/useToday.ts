"use client";

import { useMemo, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getSnapshot = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};
const getServerSnapshot = () => null;

/**
 * Today's date, read only in the browser so that prerendered HTML
 * never depends on the build date. Returns null during SSR.
 */
export function useToday(): Date | null {
  const key = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => {
    if (!key) return null;
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m, d);
  }, [key]);
}
