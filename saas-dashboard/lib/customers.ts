import { getSupabase } from "./supabase/public";
import type { SubscriptionStatus } from "./database.types";

export const PAGE_SIZE = 12;
/** Paying customers with a health score below this are "at risk" (the yellow and red part of the health bar) */
export const AT_RISK_BELOW = 70;

export const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "active", label: "Paying" },
  { id: "trialing", label: "Trial" },
  { id: "at_risk", label: "At risk" },
  { id: "past_due", label: "Past due" },
  { id: "canceled", label: "Canceled" },
] as const;
export type StatusTab = (typeof STATUS_TABS)[number]["id"];

export const SORTS = {
  created: "Newest",
  name: "Name",
  mrr: "MRR",
  ltv: "Lifetime value",
  health: "Health",
} as const;
export type SortKey = keyof typeof SORTS;
const SORT_COLUMN: Record<SortKey, string> = {
  created: "created_at", name: "name", mrr: "mrr_cents", ltv: "ltv_cents", health: "health_score",
};

export type CustomerQuery = {
  q: string;
  status: StatusTab;
  plan: string;
  country: string;
  sort: SortKey;
  dir: "asc" | "desc";
  page: number;
};

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parseCustomerQuery(sp: Raw): CustomerQuery {
  const status = one(sp.status);
  const sort = one(sp.sort);
  return {
    q: one(sp.q).trim().slice(0, 80),
    status: STATUS_TABS.some((t) => t.id === status) ? (status as StatusTab) : "all",
    plan: one(sp.plan),
    country: one(sp.country).toUpperCase().slice(0, 2),
    sort: sort in SORTS ? (sort as SortKey) : "created",
    dir: one(sp.dir) === "asc" ? "asc" : "desc",
    page: Math.max(1, Number.parseInt(one(sp.page)) || 1),
  };
}

/** Query string for the list with some values changed; defaults are left out to keep URLs short. */
export function customerSearch(q: CustomerQuery, change: Partial<CustomerQuery> = {}) {
  const v = { ...q, ...change };
  const p = new URLSearchParams();
  if (v.q) p.set("q", v.q);
  if (v.status !== "all") p.set("status", v.status);
  if (v.plan) p.set("plan", v.plan);
  if (v.country) p.set("country", v.country);
  if (v.sort !== "created") p.set("sort", v.sort);
  if (v.dir !== "desc") p.set("dir", v.dir);
  if (v.page > 1) p.set("page", String(v.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** PostgREST `or` filters treat , ( ) as syntax, so they are removed from the search text. */
const clean = (s: string) => s.replace(/[,()*%\\]/g, " ").trim();

export async function listCustomers(query: CustomerQuery) {
  const db = getSupabase();
  let req = db.from("customer_overview").select("*", { count: "exact" });

  const term = clean(query.q);
  if (term) req = req.or(`name.ilike.*${term}*,company.ilike.*${term}*,email.ilike.*${term}*`);
  if (query.status === "at_risk") req = req.in("status", ["active", "past_due"]).lt("health_score", AT_RISK_BELOW);
  else if (query.status !== "all") req = req.eq("status", query.status as SubscriptionStatus);
  if (query.plan) req = req.eq("plan_id", query.plan);
  if (query.country) req = req.eq("country_code", query.country);

  const from = (query.page - 1) * PAGE_SIZE;
  const { data, count, error } = await req
    .order(SORT_COLUMN[query.sort], { ascending: query.dir === "asc" })
    .order("id")
    .range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(`Could not load customers: ${error.message}`);
  return { rows: data ?? [], total: count ?? 0 };
}

/** Number of customers in each status tab */
export async function countByStatus() {
  const db = getSupabase();
  const head = () => db.from("customer_overview").select("id", { count: "exact", head: true });
  const results = await Promise.all([
    head(),
    head().eq("status", "active"),
    head().eq("status", "trialing"),
    head().in("status", ["active", "past_due"]).lt("health_score", AT_RISK_BELOW),
    head().eq("status", "past_due"),
    head().eq("status", "canceled"),
  ]);
  const ids = STATUS_TABS.map((t) => t.id);
  return Object.fromEntries(results.map((r, i) => [ids[i], r.count ?? 0])) as Record<StatusTab, number>;
}

export async function getCountriesInUse() {
  const db = getSupabase();
  const { data } = await db.from("revenue_by_country").select("country, country_code").order("country");
  return data ?? [];
}

export async function getPlans() {
  const db = getSupabase();
  const { data, error } = await db.from("plans").select("*").order("sort_order");
  if (error) throw new Error(`Could not load plans: ${error.message}`);
  return data ?? [];
}

export async function getCustomer(id: string) {
  const db = getSupabase();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await db.from("customer_overview").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load the customer: ${error.message}`);
  return data;
}

export async function getCustomerNotes(id: string) {
  const db = getSupabase();
  const { data } = await db.from("customers").select("notes").eq("id", id).maybeSingle();
  return data?.notes ?? null;
}

export async function getCustomerHistory(id: string) {
  const db = getSupabase();
  const [payments, events] = await Promise.all([
    db.from("payments").select("*").eq("customer_id", id).order("created_at", { ascending: false }).limit(24),
    db.from("subscription_events").select("*").eq("customer_id", id).order("occurred_at", { ascending: false }).limit(20),
  ]);
  if (payments.error) throw new Error(`Could not load payments: ${payments.error.message}`);
  if (events.error) throw new Error(`Could not load history: ${events.error.message}`);
  return { payments: payments.data ?? [], events: events.data ?? [] };
}

/** Paying customers on monthly and on yearly billing */
export async function countByInterval() {
  const db = getSupabase();
  const head = (interval: "month" | "year") =>
    db.from("customer_overview").select("id", { count: "exact", head: true }).in("status", ["active", "past_due"]).eq("billing_interval", interval);
  const [m, y] = await Promise.all([head("month"), head("year")]);
  if (m.error || y.error) throw new Error(`Could not count billing intervals: ${(m.error ?? y.error)!.message}`);
  return { month: m.count ?? 0, year: y.count ?? 0 };
}

/** Customers ordered by an upcoming date: trials that end soon, renewals, or past-due accounts */
export async function upcoming(kind: "trial" | "renewal" | "past_due", limit = 6) {
  const db = getSupabase();
  let req = db.from("customer_overview").select("*");
  if (kind === "trial") req = req.eq("status", "trialing").order("trial_ends_at", { ascending: true });
  else if (kind === "renewal") req = req.eq("status", "active").gte("current_period_end", new Date().toISOString()).order("current_period_end", { ascending: true });
  else req = req.eq("status", "past_due").order("mrr_cents", { ascending: false });
  const { data, error } = await req.limit(limit);
  if (error) throw new Error(`Could not load subscriptions: ${error.message}`);
  return data ?? [];
}

export async function getTrialFunnel(months = 12) {
  const db = getSupabase();
  const { data, error } = await db.from("trial_funnel").select("*").order("month", { ascending: false }).limit(months);
  if (error) throw new Error(`Could not load trials: ${error.message}`);
  return (data ?? []).reverse();
}
