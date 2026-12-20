import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { PeriodTabs } from "@/components/overview/PeriodTabs";
import { KpiCard } from "@/components/overview/KpiCard";
import { RevenueChart } from "@/components/overview/RevenueChart";
import { PlansRing } from "@/components/overview/PlansRing";
import { RecentPayments } from "@/components/overview/RecentPayments";
import { TopCountries } from "@/components/overview/TopCountries";
import { Icon } from "@/components/icons";
import { DataError } from "@/components/DataError";
import {
  PERIODS, getMetrics, getMrrByMonth, getPlanBreakdown, getRecentPayments, getTopCountries, parsePeriod,
} from "@/lib/queries";
import { arpu, forecastMrr, monthlyChurn, nextMilestone } from "@/lib/metrics";
import { change, count, money, money2, moneyCompact, monthYear, shortDate } from "@/lib/format";

type Search = PageProps<"/">["searchParams"];

export default function OverviewPage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <PageHeader title="Overview">
        <Suspense fallback={<PeriodTabs active="30d" />}>
          <Tabs searchParams={searchParams} />
        </Suspense>
        <Link href="/reports"
              className="hidden items-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold whitespace-nowrap hover:brightness-110 md:flex">
          <Icon name="plus" width={16} height={16} strokeWidth={2.4} /> New report
        </Link>
      </PageHeader>
      <Suspense fallback={<OverviewSkeleton />}>
        <Overview searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Tabs({ searchParams }: { searchParams: Search }) {
  return <PeriodTabs active={parsePeriod((await searchParams).period)} />;
}

async function Overview({ searchParams }: { searchParams: Search }) {
  const period = parsePeriod((await searchParams).period);
  const periodName = PERIODS.find((p) => p.id === period)!.long;

  let data;
  try {
    data = await Promise.all([
      getMetrics(period),
      getPlanBreakdown(),
      getTopCountries(5),
      getRecentPayments(5),
      getMrrByMonth(13),
    ]);
  } catch (e) {
    return <DataError error={e} />;
  }
  const [{ current, previous }, plans, countries, payments, months] = data;

  const now = current[current.length - 1];
  const start = current[0];
  const prevStart = previous[0];
  const churn = monthlyChurn(current);
  const churnPrev = monthlyChurn(previous);
  const since = `since ${shortDate(start.at)}`;
  const monthly = period === "12m";
  const forecast = forecastMrr(current, Math.max(2, Math.round((current.length - 1) / 3)), monthly);
  const netChange = now.mrr_cents - start.mrr_cents;
  const prevChange = start.mrr_cents - prevStart.mrr_cents;
  const milestone = nextMilestone(now.mrr_cents, months[0]?.mrr_cents ?? 0);
  const totalMrr = plans.reduce((s, p) => s + p.mrr_cents, 0);

  return (
    <div className="space-y-4">
      <section aria-label="Key numbers" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Monthly recurring revenue" value={money(now.mrr_cents)}
                 delta={change(now.mrr_cents, start.mrr_cents)} trend={current.map((p) => p.mrr_cents)} color="#ffffff"
                 note={since} />
        <KpiCard label="Paying customers" value={count(now.paying_customers)}
                 delta={change(now.paying_customers, start.paying_customers)}
                 trend={current.map((p) => p.paying_customers)} color="#64d2ff" note={since} />
        <KpiCard label="Monthly churn" value={`${churn.toFixed(2)}%`} delta={churn - churnPrev} unit="pp" invert
                 trend={current.map((p) => p.churned_customers)} color="#ff8a80" note="vs period before" />
        <KpiCard label="Avg. revenue per customer" value={money2(arpu(now))}
                 delta={change(arpu(now), arpu(start))} trend={current.map(arpu)} color="#7cf29a" note={since} />
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="card p-4 sm:p-5 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            <div>
              <h2 className="text-[15px] font-semibold">Revenue growth</h2>
              <p className="text-xs text-white/60">
                {netChange >= 0 ? "+" : "−"}{money(Math.abs(netChange))} MRR in the {periodName}
                {prevStart.mrr_cents > 0 && (
                  <> · {prevChange >= 0 ? "+" : "−"}{money(Math.abs(prevChange))} the period before</>
                )}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-4 text-xs text-white/70">
              <span className="flex items-center gap-1.5"><i className="h-0.5 w-4 rounded bg-white" />MRR</span>
              <span className="flex items-center gap-1.5"><i className="h-0.5 w-4 rounded border-t-2 border-dashed border-[#64d2ff]" />Forecast</span>
            </div>
          </div>
          <RevenueChart monthly={monthly} forecast={forecast}
                        points={current.map((p) => ({ at: p.at, cents: p.mrr_cents }))} />
        </section>

        <section className="card p-4 sm:p-5">
          <div className="mb-4 flex items-center">
            <h2 className="text-[15px] font-semibold">Plans</h2>
            <span className="ml-auto text-xs text-white/60">Today</span>
          </div>
          <PlansRing plans={plans} />
          {milestone?.date && (
            <div className="well mt-4 flex items-center gap-3 rounded-2xl p-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-black/25 text-good">
                <Icon name="target" width={18} height={18} />
              </span>
              <div className="min-w-0 text-sm">
                <div className="font-semibold">{moneyCompact(milestone.target * 100)} ARR by {monthYear(milestone.date)}</div>
                <div className="text-xs text-white/60">At {(milestone.monthlyGrowth * 100).toFixed(1)}% monthly growth over the past year</div>
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2"><RecentPayments payments={payments} /></div>
        <TopCountries countries={countries} totalCents={totalMrr} />
      </div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="card h-[138px] p-5"><div className="skeleton h-full" /></div>)}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card h-[330px] p-5 lg:col-span-2"><div className="skeleton h-full" /></div>
        <div className="card h-[330px] p-5"><div className="skeleton h-full" /></div>
      </div>
    </div>
  );
}
