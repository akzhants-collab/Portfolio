import { getSupabase } from "@/lib/supabase/public";

/** CSV downloads for the Payments and Reports pages: /api/export/payments, /customers, /mrr */
const EXPORTS = {
  payments: {
    from: "payment_feed",
    order: "created_at",
    columns: ["invoice_number", "created_at", "customer_name", "company", "email", "country_code", "plan_name", "method", "status", "amount_cents"],
  },
  customers: {
    from: "customer_overview",
    order: "created_at",
    columns: ["name", "email", "company", "country", "plan_name", "billing_interval", "seats", "status", "mrr_cents", "ltv_cents", "health_score", "created_at"],
  },
  mrr: {
    from: "mrr_by_month",
    order: "month",
    columns: ["month", "new_cents", "expansion_cents", "contraction_cents", "churned_cents", "net_new_cents", "mrr_cents", "new_customers", "churned_customers", "paying_customers"],
  },
} as const;

/** Quote a value when it has a comma, quote or line break; guard against formulas in spreadsheet apps */
function cell(v: unknown) {
  if (v == null) return "";
  let s = String(v);
  if (/^[=+\-@]/.test(s) && Number.isNaN(Number(s))) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(_: Request, ctx: RouteContext<"/api/export/[name]">) {
  const { name } = await ctx.params;
  const spec = EXPORTS[name as keyof typeof EXPORTS];
  if (!spec) return new Response("Unknown export", { status: 404 });

  const db = getSupabase();
  const rows: Record<string, unknown>[] = [];
  // Supabase returns at most 1000 rows per request, so read in pages
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from(spec.from).select(spec.columns.join(",")).order(spec.order, { ascending: false }).range(from, from + 999);
    if (error) return new Response(`Could not export: ${error.message}`, { status: 500 });
    rows.push(...((data ?? []) as unknown as Record<string, unknown>[]));
    if (!data || data.length < 1000) break;
  }

  // Money is stored in cents; the file shows dollars
  const header = spec.columns.map((c) => c.replace(/_cents$/, "_usd"));
  const lines = rows.map((r) => spec.columns.map((c) => cell(c.endsWith("_cents") && r[c] != null ? (Number(r[c]) / 100).toFixed(2) : r[c])).join(","));
  const csv = [header.join(","), ...lines].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="metrica-${name}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
