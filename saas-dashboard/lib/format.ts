const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const usdCompact = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1,
});
const num = new Intl.NumberFormat("en-US");

/** 5349435 -> "$53,494" */
export const money = (cents: number) => usd0.format(Math.round(cents / 100));
/** 22105 -> "$221.05" */
export const money2 = (cents: number) => usd2.format(cents / 100);
/** 5349435 -> "$53.5K" */
export const moneyCompact = (cents: number) => usdCompact.format(cents / 100);
export const count = (n: number) => num.format(n);

/** Percentage change from `before` to `now`, or null when it can't be computed. */
export function change(now: number | null | undefined, before: number | null | undefined) {
  if (now == null || before == null || before === 0) return null;
  return ((now - before) / Math.abs(before)) * 100;
}

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export const monthYear = (d: Date) => d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export function initials(name: string) {
  return name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}
