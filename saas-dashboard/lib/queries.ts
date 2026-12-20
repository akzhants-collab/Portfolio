import { getSupabase } from "./supabase";

/** Throws with a readable message when Supabase returns an error. */
function must<T>(res: { data: T | null; error: { message: string } | null }, what: string): NonNullable<T> {
  if (res.error) throw new Error(`Could not load ${what}: ${res.error.message}`);
  if (res.data == null) throw new Error(`No ${what} returned`);
  return res.data as NonNullable<T>;
}

export async function getKpis() {
  const db = getSupabase();
  const { data, error } = await db.from("dashboard_kpis").select("*").single();
  if (error) throw new Error(`Could not load KPIs: ${error.message}`);
  return data;
}

/** MRR movements for the last `months` months, oldest first. */
export async function getMrrByMonth(months = 12) {
  const db = getSupabase();
  const rows = must(
    await db.from("mrr_by_month").select("*").order("month", { ascending: false }).limit(months),
    "MRR history",
  );
  return rows.reverse();
}

/** Number of rows in every table, to show that the database is connected and seeded. */
export async function getTableCounts() {
  const db = getSupabase();
  const tables = ["customers", "subscriptions", "payments", "subscription_events", "plans"] as const;
  const counts = await Promise.all(
    tables.map(async (t) => {
      const { count, error } = await db.from(t).select("*", { count: "exact", head: true });
      if (error) throw new Error(`Could not count ${t}: ${error.message}`);
      return [t, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(counts) as Record<(typeof tables)[number], number>;
}
