import { getSupabase } from "./supabase/public";
import type { Period } from "./database.types";

/** Throws with a readable message when Supabase returns an error. */
function must<T>(res: { data: T | null; error: { message: string } | null }, what: string): NonNullable<T> {
  if (res.error) throw new Error(`Could not load ${what}: ${res.error.message}`);
  if (res.data == null) throw new Error(`No ${what} returned`);
  return res.data as NonNullable<T>;
}

export const PERIODS: { id: Period; label: string; long: string }[] = [
  { id: "7d", label: "7D", long: "last 7 days" },
  { id: "30d", label: "30D", long: "last 30 days" },
  { id: "90d", label: "90D", long: "last 90 days" },
  { id: "12m", label: "12M", long: "last 12 months" },
];

export function parsePeriod(value: string | string[] | undefined): Period {
  return PERIODS.some((p) => p.id === value) ? (value as Period) : "30d";
}

/**
 * MRR and customer counts over the chosen period and the one before it.
 * `current` has n + 1 points (start .. now), `previous` the n + 1 points before that.
 */
export async function getMetrics(period: Period) {
  const db = getSupabase();
  const points = must(await db.rpc("metrics_series", { period }), "metrics");
  const n = (points.length - 1) / 2;
  return { current: points.slice(n), previous: points.slice(0, n + 1) };
}

export async function getPlanBreakdown() {
  const db = getSupabase();
  return must(await db.from("plan_breakdown").select("*").order("sort_order"), "plans");
}

export async function getTopCountries(limit = 5) {
  const db = getSupabase();
  return must(
    await db.from("revenue_by_country").select("*").order("mrr_cents", { ascending: false }).limit(limit),
    "countries",
  );
}

export async function getRecentPayments(limit = 5) {
  const db = getSupabase();
  return must(
    await db.from("payment_feed").select("*").order("created_at", { ascending: false }).limit(limit),
    "payments",
  );
}

/** Failed payments in the last `days` days, for the notifications menu. */
export async function getAlerts(days = 7) {
  const db = getSupabase();
  const since = new Date(Date.now() - days * 864e5).toISOString();
  return must(
    await db
      .from("payment_feed")
      .select("id, customer_name, company, amount_cents, created_at, status")
      .eq("status", "failed")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(6),
    "alerts",
  );
}

/** MRR at the end of each month for the last `months` months, oldest first. */
export async function getMrrByMonth(months = 12) {
  const db = getSupabase();
  const rows = must(
    await db.from("mrr_by_month").select("*").order("month", { ascending: false }).limit(months),
    "MRR history",
  );
  return rows.reverse();
}

/** Retention of the last `cohorts` monthly cohorts */
export async function getCohorts(cohorts = 12) {
  const db = getSupabase();
  const from = new Date();
  from.setUTCDate(1);
  from.setUTCMonth(from.getUTCMonth() - (cohorts - 1));
  return must(
    await db.from("cohort_retention").select("*").gte("cohort", from.toISOString().slice(0, 10)).order("cohort").order("month_number"),
    "cohort retention",
  );
}

export async function getAllCountries() {
  const db = getSupabase();
  return must(await db.from("revenue_by_country").select("*").order("mrr_cents", { ascending: false }), "countries");
}
