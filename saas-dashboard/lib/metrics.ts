import type { MetricsPoint } from "./database.types";

/**
 * Monthly churn rate over a series, in percent: customers lost divided by the average number
 * of paying customers, scaled to 30 days so that every period is comparable.
 */
export function monthlyChurn(points: MetricsPoint[]) {
  if (points.length < 2) return 0;
  const lost = points.slice(1).reduce((s, p) => s + p.churned_customers, 0);
  const avg = points.reduce((s, p) => s + p.paying_customers, 0) / points.length;
  const days = (new Date(points[points.length - 1].at).getTime() - new Date(points[0].at).getTime()) / 864e5;
  return avg && days ? (lost / avg) * (30 / days) * 100 : 0;
}

export const arpu = (p: MetricsPoint) => (p.paying_customers ? p.mrr_cents / p.paying_customers : 0);

/** Straight-line forecast of MRR for the next `count` points, fitted to the given points. */
export function forecastMrr(points: MetricsPoint[], count: number, monthly: boolean) {
  const n = points.length;
  const xs = points.map((_, i) => i);
  const ys = points.map((p) => p.mrr_cents);
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  const slope =
    xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / (xs.reduce((s, x) => s + (x - mx) ** 2, 0) || 1);
  const last = points[n - 1];
  const stepMs = n > 1 ? new Date(last.at).getTime() - new Date(points[n - 2].at).getTime() : 864e5;

  return Array.from({ length: count }, (_, k) => {
    const d = new Date(last.at);
    if (monthly) d.setUTCMonth(d.getUTCMonth() + k + 1);
    else d.setTime(d.getTime() + stepMs * (k + 1));
    return { at: d.toISOString(), cents: Math.round(last.mrr_cents + slope * (k + 1)) };
  });
}

const MILESTONES = [100_000, 250_000, 500_000, 1_000_000, 2_000_000, 5_000_000, 10_000_000, 25_000_000];

/** The next ARR milestone and when it is reached at the average monthly growth of the past year. */
export function nextMilestone(mrrNowCents: number, mrrYearAgoCents: number) {
  const arr = (mrrNowCents / 100) * 12;
  const target = MILESTONES.find((m) => m > arr);
  if (!target || mrrYearAgoCents <= 0) return null;
  const monthlyGrowth = (mrrNowCents / mrrYearAgoCents) ** (1 / 12) - 1;
  if (monthlyGrowth <= 0) return { target, monthlyGrowth, date: null };
  const months = Math.log(target / arr) / Math.log(1 + monthlyGrowth);
  const date = new Date();
  date.setUTCMonth(date.getUTCMonth() + Math.ceil(months));
  return { target, monthlyGrowth, date };
}
