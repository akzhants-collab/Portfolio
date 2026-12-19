/** Demo-only: bookings and requests are kept in this browser, there is no backend. */
export function saveLocal(key: "bookings" | "requests", item: object) {
  try {
    const k = `wayfare:${key}`;
    const list = JSON.parse(window.localStorage.getItem(k) ?? "[]") as object[];
    window.localStorage.setItem(k, JSON.stringify([...list, { ...item, createdAt: new Date().toISOString() }]));
  } catch {
    // Storage can be full or blocked; the confirmation still shows.
  }
}
