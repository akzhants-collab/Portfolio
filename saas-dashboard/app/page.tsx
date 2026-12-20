import { Suspense } from "react";
import { connection } from "next/server";
import { getKpis, getMrrByMonth, getTableCounts } from "@/lib/queries";
import { change, count, money, money2, monthLabel } from "@/lib/format";

// Stage 1: a temporary screen that proves the database is connected.
// It is replaced by the real Overview in stage 2.

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="backdrop" />
      <section className="glass w-full max-w-4xl rounded-[32px] p-5 sm:rounded-[40px] sm:p-8">
        <p className="text-sm text-white/60">Metrica · stage 1</p>
        <h1 className="text-3xl font-semibold tracking-tight">Database status</h1>
        <Suspense fallback={<p className="mt-8 text-white/60">Connecting to Supabase…</p>}>
          <DatabaseStatus />
        </Suspense>
      </section>
    </main>
  );
}

async function DatabaseStatus() {
  await connection();
  let data;
  try {
    data = await Promise.all([getTableCounts(), getKpis(), getMrrByMonth(12)]);
  } catch (e) {
    return (
      <div className="mt-6 rounded-3xl bg-black/30 p-5">
        <p className="font-semibold text-bad">Not connected</p>
        <p className="mt-2 text-sm text-white/70">{e instanceof Error ? e.message : String(e)}</p>
      </div>
    );
  }
  {
    const [counts, kpis, mrr] = data;
    const max = Math.max(...mrr.map((m) => m.mrr_cents));
    const mrrChange = change(kpis.mrr_cents, kpis.mrr_cents_30d_ago);

    return (
      <div className="mt-6 space-y-5">
        <p className="inline-flex items-center gap-2 rounded-full bg-black/30 px-3 py-1 text-sm font-semibold text-good">
          <span className="size-2 rounded-full bg-good" /> Connected
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {Object.entries(counts).map(([table, n]) => (
            <div key={table} className="glass-card rounded-3xl p-4">
              <div className="text-xs text-white/60">{table.replace("_", " ")}</div>
              <div className="mt-1 text-2xl font-semibold">{count(n)}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Kpi label="MRR" value={money(kpis.mrr_cents)} delta={mrrChange} />
          <Kpi label="Paying customers" value={count(kpis.paying_customers)}
               delta={change(kpis.paying_customers, kpis.paying_customers_30d_ago)} />
          <Kpi label="Churn, last 30 days" value={`${kpis.churn_rate_pct ?? 0}%`} />
          <Kpi label="ARPU" value={money2(kpis.arpu_cents ?? 0)}
               delta={change(kpis.arpu_cents, kpis.arpu_cents_30d_ago)} />
        </div>

        <div className="glass-card rounded-3xl p-5">
          <div className="mb-4 text-sm font-semibold">MRR at the end of each month</div>
          <div className="flex h-40 items-end gap-1 sm:gap-2">
            {mrr.map((m) => (
              <div key={m.month} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                <div className="w-full rounded-xl bg-white/80" style={{ height: `${(m.mrr_cents / max) * 120}px` }}
                     title={money(m.mrr_cents)} />
                <span className="text-[10px] text-white/60 sm:text-[11px]">{monthLabel(m.month)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
}

function Kpi({ label, value, delta }: { label: string; value: string; delta?: number | null }) {
  return (
    <div className="glass-card rounded-3xl p-4">
      <div className="text-xs text-white/60">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
      {delta != null && (
        <span className={`mt-2 inline-block rounded-full bg-black/30 px-2 py-0.5 text-xs font-semibold ${delta >= 0 ? "text-good" : "text-bad"}`}>
          {delta >= 0 ? "↑" : "↓"} {Math.abs(delta).toFixed(1)}%
        </span>
      )}
    </div>
  );
}
