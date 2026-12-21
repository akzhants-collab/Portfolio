import { getSupabase } from "./supabase/public";
import type { PaymentStatus } from "./database.types";

export const PAYMENTS_PAGE_SIZE = 15;

export const PAYMENT_TABS = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "failed", label: "Failed" },
  { id: "refunded", label: "Refunded" },
] as const;
export type PaymentTab = (typeof PAYMENT_TABS)[number]["id"];

export const RANGES = [
  { id: "30d", label: "Last 30 days", days: 30 },
  { id: "90d", label: "Last 90 days", days: 90 },
  { id: "12m", label: "Last 12 months", days: 365 },
  { id: "all", label: "All time", days: 0 },
] as const;
export type RangeId = (typeof RANGES)[number]["id"];

export const METHODS = [
  { id: "card", label: "Card" },
  { id: "paypal", label: "PayPal" },
  { id: "bank_transfer", label: "Bank transfer" },
] as const;

export type PaymentQuery = { q: string; status: PaymentTab; method: string; range: RangeId; page: number };

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parsePaymentQuery(sp: Raw): PaymentQuery {
  const status = one(sp.status), range = one(sp.range), method = one(sp.method);
  return {
    q: one(sp.q).trim().slice(0, 80),
    status: PAYMENT_TABS.some((t) => t.id === status) ? (status as PaymentTab) : "all",
    method: METHODS.some((m) => m.id === method) ? method : "",
    range: RANGES.some((r) => r.id === range) ? (range as RangeId) : "90d",
    page: Math.max(1, Number.parseInt(one(sp.page)) || 1),
  };
}

export function paymentSearch(q: PaymentQuery, change: Partial<PaymentQuery> = {}) {
  const v = { ...q, ...change };
  const p = new URLSearchParams();
  if (v.q) p.set("q", v.q);
  if (v.status !== "all") p.set("status", v.status);
  if (v.method) p.set("method", v.method);
  if (v.range !== "90d") p.set("range", v.range);
  if (v.page > 1) p.set("page", String(v.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}

const clean = (s: string) => s.replace(/[,()*%\\]/g, " ").trim();

function since(range: RangeId) {
  const days = RANGES.find((r) => r.id === range)!.days;
  return days ? new Date(Date.now() - days * 864e5).toISOString() : null;
}

/** Payments with the filters that don't depend on the status tab */
function filtered(query: PaymentQuery, head = false) {
  const db = getSupabase();
  let req = db.from("payment_feed").select("*", { count: "exact", head });
  const term = clean(query.q);
  if (term) req = req.or(`invoice_number.ilike.*${term}*,customer_name.ilike.*${term}*,company.ilike.*${term}*`);
  if (query.method) req = req.eq("method", query.method);
  const from = since(query.range);
  if (from) req = req.gte("created_at", from);
  return req;
}

export async function listPayments(query: PaymentQuery) {
  let req = filtered(query);
  if (query.status !== "all") req = req.eq("status", query.status as PaymentStatus);
  const from = (query.page - 1) * PAYMENTS_PAGE_SIZE;
  const { data, count, error } = await req
    .order("created_at", { ascending: false }).order("id")
    .range(from, from + PAYMENTS_PAGE_SIZE - 1);
  if (error) throw new Error(`Could not load payments: ${error.message}`);
  return { rows: data ?? [], total: count ?? 0 };
}

export async function countPaymentsByStatus(query: PaymentQuery) {
  const results = await Promise.all([
    filtered(query, true),
    filtered(query, true).eq("status", "paid"),
    filtered(query, true).eq("status", "failed"),
    filtered(query, true).eq("status", "refunded"),
  ]);
  const err = results.find((r) => r.error)?.error;
  if (err) throw new Error(`Could not count payments: ${err.message}`);
  return Object.fromEntries(PAYMENT_TABS.map((t, i) => [t.id, results[i].count ?? 0])) as Record<PaymentTab, number>;
}

export async function getCashByMonth(months = 12) {
  const db = getSupabase();
  const { data, error } = await db.from("cash_by_month").select("*").order("month", { ascending: false }).limit(months);
  if (error) throw new Error(`Could not load payments by month: ${error.message}`);
  return (data ?? []).reverse();
}
