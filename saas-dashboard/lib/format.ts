const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const num = new Intl.NumberFormat("en-US");

/** 5349435 -> "$53,494" */
export const money = (cents: number) => usd0.format(Math.round(cents / 100));
/** 22105 -> "$221.05" */
export const money2 = (cents: number) => usd2.format(cents / 100);
export const count = (n: number) => num.format(n);

/** Percentage change from `before` to `now`, or null when it can't be computed. */
export function change(now: number | null, before: number | null) {
  if (now == null || before == null || before === 0) return null;
  return ((now - before) / Math.abs(before)) * 100;
}

export const monthLabel = (isoDate: string) =>
  new Date(isoDate + "T00:00:00Z").toLocaleString("en-US", { month: "short", timeZone: "UTC" });
