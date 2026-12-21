import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { KpiCard } from "@/components/overview/KpiCard";
import { BarChart, Legend } from "@/components/charts/BarChart";
import { DataError } from "@/components/DataError";
import { Icon } from "@/components/icons";
import { getMrrByMonth } from "@/lib/queries";
import { getCashByMonth } from "@/lib/payments";
import { MOVEMENT_COLORS as C } from "@/lib/chartColors";
import { change, money } from "@/lib/format";

export const metadata: Metadata = { title: "Revenue" };

export default function RevenuePage() {
  return (
    <>
      <PageHeader title="Revenue">
        <a href="/api/export/mrr" download
           className="flex items-center gap-1.5 rounded-full bg-white/12 p-2.5 text-sm font-medium whitespace-nowrap hover:bg-white/20 md:px-4">
          <Icon name="download" width={17} height={17} /> <span className="hidden md:inline">Export CSV</span>
        </a>
      </PageHeader>
      <Suspense fallback={<RevenueSkeleton />}>
        <Revenue />
      </Suspense>
    </>
  );
}

const signed = (cents: number) => `${cents >= 0 ? "+" : "−"}${money(Math.abs(cents))}`;
const monthName = (iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", year: "numeric" }) =>
  new Date(iso).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });

async function Revenue() {
  await connection();
  let data;
  try {
    data = await Promise.all([getMrrByMonth(13), getCashByMonth(12)]);
  } catch (e) {
    return <DataError error={e} />;
  }
  const [all, cash] = data;
  const months = all.slice(-12);
  const now = all[all.length - 1];
  const yearAgo = all[0];
  const sum = (f: (m: (typeof all)[number]) => number) => months.reduce((s, m) => s + f(m), 0);
  const expansion = sum((m) => m.expansion_cents);
  const lost = sum((m) => m.contraction_cents + m.churned_cents);
  // Net revenue retention: what last year's MRR became after upgrades, downgrades and cancellations
  const nrr = yearAgo.mrr_cents ? (100 * (yearAgo.mrr_cents + expansion + lost)) / yearAgo.mrr_cents : null;
  const quickRatio = lost ? (sum((m) => m.new_cents) + expansion) / Math.abs(lost) : null;
  const since = `since ${monthName(yearAgo.month)}`;

  return (
    <div className="space-y-4">
      <section aria-label="Key numbers" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Monthly recurring revenue" value={money(now.mrr_cents)} delta={change(now.mrr_cents, yearAgo.mrr_cents)}
                 trend={all.map((m) => m.mrr_cents)} color="#ffffff" note={since} />
        <KpiCard label="Net new MRR this month" value={signed(now.net_new_cents)} delta={null}
                 trend={months.map((m) => m.net_new_cents)} color={C.new} note={`last month ${signed(all[all.length - 2].net_new_cents)}`} />
        <KpiCard label="Expansion MRR, 12 months" value={money(expansion)} delta={null}
                 trend={months.map((m) => m.expansion_cents)} color={C.expansion} note="from upgrades" />
        <KpiCard label="Net revenue retention" value={nrr == null ? "—" : `${nrr.toFixed(0)}%`} delta={null}
                 trend={months.map((m) => m.mrr_cents)} color="#7cf29a" note={quickRatio ? `quick ratio ${quickRatio.toFixed(1)}` : "last 12 months"} />
      </section>

      <section className="card p-4 sm:p-5" aria-labelledby="moves-title">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="moves-title" className="text-[15px] font-semibold">MRR movements</h2>
            <p className="text-sm text-white/60">What was added and lost each month, and the net change</p>
          </div>
          <Legend items={[
            { label: "New", color: C.new }, { label: "Expansion", color: C.expansion },
            { label: "Contraction", color: C.contraction }, { label: "Churn", color: C.churn },
            { label: "Net new", color: "#fff", line: true },
          ]} />
        </div>
        <BarChart title="MRR movements by month" signedValues months={months.map((m) => m.month)}
                  series={[
                    { label: "New", color: C.new, values: months.map((m) => m.new_cents) },
                    { label: "Expansion", color: C.expansion, values: months.map((m) => m.expansion_cents) },
                    { label: "Contraction", color: C.contraction, values: months.map((m) => m.contraction_cents) },
                    { label: "Churn", color: C.churn, values: months.map((m) => m.churned_cents) },
                  ]}
                  line={{ label: "Net new", values: months.map((m) => m.net_new_cents) }} />
      </section>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.15fr]">
        <section className="card p-4 sm:p-5" aria-labelledby="cash-title">
          <h2 id="cash-title" className="text-[15px] font-semibold">Cash collected</h2>
          <p className="mb-3 text-sm text-white/60">Paid invoices by month, after refunds are taken out</p>
          <BarChart title="Cash collected by month" months={cash.map((m) => m.month)}
                    series={[{ label: "Collected", color: C.new, values: cash.map((m) => m.collected_cents) }]} />
          <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-sm">
            <div><dt className="text-xs text-white/60">Collected, 12 months</dt><dd className="mt-0.5 text-lg font-semibold">{money(cash.reduce((s, m) => s + m.collected_cents, 0))}</dd></div>
            <div><dt className="text-xs text-white/60">Refunded</dt><dd className="mt-0.5 text-lg font-semibold">{money(cash.reduce((s, m) => s + m.refunded_cents, 0))}</dd></div>
            <div><dt className="text-xs text-white/60">Failed, not collected</dt><dd className="mt-0.5 text-lg font-semibold">{money(cash.reduce((s, m) => s + m.failed_cents, 0))}</dd></div>
          </dl>
        </section>

        <section className="card overflow-x-auto p-4 sm:p-5" aria-labelledby="table-title">
          <h2 id="table-title" className="mb-2 text-[15px] font-semibold">Month by month</h2>
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-right text-xs text-white/60">
                <th className="py-2 text-left font-medium">Month</th>
                <th className="py-2 font-medium">New</th>
                <th className="py-2 font-medium">Expansion</th>
                <th className="py-2 font-medium">Lost</th>
                <th className="py-2 font-medium">Net</th>
                <th className="py-2 font-medium">MRR</th>
              </tr>
            </thead>
            <tbody>
              {[...months].reverse().map((m) => (
                <tr key={m.month} className="border-t border-white/10 text-right">
                  <th className="py-2 text-left font-normal text-white/80">{monthName(m.month)}</th>
                  <td className="py-2">{money(m.new_cents)}</td>
                  <td className="py-2">{money(m.expansion_cents)}</td>
                  <td className="py-2 text-white/70">{signed(m.contraction_cents + m.churned_cents)}</td>
                  <td className={`py-2 font-semibold ${m.net_new_cents >= 0 ? "text-good" : "text-bad"}`}>{signed(m.net_new_cents)}</td>
                  <td className="py-2 font-semibold">{money(m.mrr_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

function RevenueSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[132px] rounded-3xl" />)}</div>
      <div className="skeleton h-[340px] rounded-3xl" />
      <div className="skeleton h-[360px] rounded-3xl" />
    </div>
  );
}
