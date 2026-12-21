import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Avatar } from "@/components/Avatar";
import { DataError } from "@/components/DataError";
import { Icon } from "@/components/icons";
import { PLAN_COLORS } from "@/components/overview/PlansRing";
import { countByInterval, countByStatus, getTrialFunnel, upcoming } from "@/lib/customers";
import { getPlanBreakdown } from "@/lib/queries";
import type { CustomerOverview } from "@/lib/database.types";
import { count, money } from "@/lib/format";

export const metadata: Metadata = { title: "Subscriptions" };

export default function SubscriptionsPage() {
  return (
    <>
      <PageHeader title="Subscriptions" />
      <Suspense fallback={<Skeleton />}>
        <Subscriptions />
      </Suspense>
    </>
  );
}

const dayMonth = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) : "—";
const daysUntil = (iso: string | null) => (iso ? Math.ceil((new Date(iso).getTime() - Date.now()) / 864e5) : null);

async function Subscriptions() {
  await connection();
  let data;
  try {
    data = await Promise.all([
      countByStatus(), countByInterval(), getPlanBreakdown(), getTrialFunnel(12),
      upcoming("trial"), upcoming("renewal"), upcoming("past_due"),
    ]);
  } catch (e) {
    return <DataError error={e} />;
  }
  const [status, interval, plans, funnel, trials, renewals, pastDue] = data;
  const paying = interval.month + interval.year;
  const totalMrr = plans.reduce((s, p) => s + p.mrr_cents, 0);
  const maxPlan = Math.max(...plans.map((p) => p.mrr_cents), 1);
  // The last two months are left out of the rate: their trials are still running
  const settled = funnel.slice(0, -2);
  const rate = settled.reduce((s, m) => s + m.converted, 0) / Math.max(1, settled.reduce((s, m) => s + m.trials, 0));
  const maxTrials = Math.max(...funnel.map((m) => m.trials), 1);

  return (
    <div className="space-y-4">
      <section aria-label="Subscriptions by status" className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <Stat label="Active" value={count(status.active)} note={`${count(paying)} paying incl. past due`} href="/customers?status=active" />
        <Stat label="On trial" value={count(status.trialing)} note={`${Math.round(rate * 100)}% of trials convert`} href="/customers?status=trialing" />
        <Stat label="Past due" value={count(status.past_due)} note="last payment failed" href="/customers?status=past_due" tone={status.past_due ? "text-warn" : undefined} />
        <Stat label="Canceled" value={count(status.canceled)} note="all time" href="/customers?status=canceled" />
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="card p-4 sm:p-5" aria-labelledby="plans-title">
          <h2 id="plans-title" className="text-[15px] font-semibold">Plans</h2>
          <p className="mb-4 text-sm text-white/60">Paying customers and MRR on each plan</p>
          <ul className="space-y-3.5">
            {plans.map((p) => (
              <li key={p.plan_id}>
                <div className="mb-1.5 flex items-baseline gap-2 text-sm">
                  <span className="size-2.5 rounded-full" style={{ background: PLAN_COLORS[p.plan_id] }} />
                  <span className="font-medium">{p.name}</span>
                  <span className="text-white/60">{count(p.customers)} customers</span>
                  <span className="ml-auto font-semibold">{money(p.mrr_cents)}</span>
                  <span className="w-10 text-right text-xs text-white/60">{totalMrr ? Math.round((100 * p.mrr_cents) / totalMrr) : 0}%</span>
                </div>
                <div className="well h-2.5 overflow-hidden rounded-full">
                  <div className="h-full rounded-full" style={{ width: `${(100 * p.mrr_cents) / maxPlan}%`, background: PLAN_COLORS[p.plan_id] }} />
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-white/10 pt-4">
            <div className="mb-2 flex justify-between text-sm">
              <span>Monthly billing <b className="ml-1">{count(interval.month)}</b></span>
              <span><b className="mr-1">{count(interval.year)}</b> Yearly billing</span>
            </div>
            <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" role="img"
                 aria-label={`${count(interval.month)} customers pay monthly, ${count(interval.year)} pay yearly`}>
              <div className="h-full bg-white/80" style={{ width: `${(100 * interval.month) / Math.max(1, paying)}%` }} />
              <div className="h-full flex-1 bg-[#0a84ff]" />
            </div>
          </div>
        </section>

        <section className="card p-4 sm:p-5" aria-labelledby="trials-title">
          <h2 id="trials-title" className="text-[15px] font-semibold">Trials and conversions</h2>
          <p className="mb-4 text-sm text-white/60">New trials each month and how many became paying customers</p>
          <ul className="space-y-2">
            {[...funnel].reverse().map((m, i) => {
              const recent = i < 2;
              return (
                <li key={m.month} className="grid grid-cols-[64px_1fr_74px] items-center gap-3 text-sm">
                  <span className="text-white/70">{new Date(m.month).toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" })}</span>
                  <span className="relative h-5">
                    <span className="absolute inset-y-0 left-0 rounded-md bg-white/22" style={{ width: `${(100 * m.trials) / maxTrials}%` }} />
                    <span className="absolute inset-y-0 left-0 rounded-md bg-[#0a84ff]" style={{ width: `${(100 * m.converted) / maxTrials}%` }} />
                  </span>
                  <span className="text-right text-xs text-white/70">
                    <b className="text-white">{m.converted}</b> of {m.trials}{recent && <span title="Trials still running">*</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/65">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-white/40" />Trials started</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-[#0a84ff]" />Became paying</span>
            <span>* trials from the last two months are still running</span>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <CustomerList title="Trials ending soon" empty="No trials right now" rows={trials}
                      right={(c) => <Due iso={c.trial_ends_at} />} more="/customers?status=trialing" />
        <CustomerList title="Renewing soon" empty="No renewals coming up" rows={renewals}
                      right={(c) => <><b className="block">{money(c.billing_interval === "year" ? c.mrr_cents * 12 : c.mrr_cents)}</b><span className="text-xs text-white/60">{dayMonth(c.current_period_end)}</span></>}
                      more="/customers?status=active" />
        <CustomerList title="Past due" empty="No failed renewals" rows={pastDue}
                      right={(c) => <><b className="block">{money(c.mrr_cents)}/mo</b><span className="text-xs text-warn">payment failed</span></>}
                      more="/payments?status=failed" />
      </div>
    </div>
  );
}

function Stat({ label, value, note, href, tone }: { label: string; value: string; note: string; href: string; tone?: string }) {
  return (
    <Link href={href} className="card group block p-4 transition-colors hover:bg-white/12 sm:p-5">
      <div className="flex items-center text-sm font-medium text-white/65">
        {label}
        <Icon name="chevron" width={16} height={16} className="ml-auto opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <div className={`mt-2 text-[28px] font-semibold tracking-tight ${tone ?? ""}`}>{value}</div>
      <div className="text-xs text-white/60">{note}</div>
    </Link>
  );
}

function Due({ iso }: { iso: string | null }) {
  const d = daysUntil(iso);
  return (
    <>
      <b className={`block ${d != null && d <= 3 ? "text-warn" : ""}`}>{d == null ? "—" : d <= 0 ? "today" : d === 1 ? "in 1 day" : `in ${d} days`}</b>
      <span className="text-xs text-white/60">{dayMonth(iso)}</span>
    </>
  );
}

function CustomerList({ title, rows, right, empty, more }: {
  title: string; rows: CustomerOverview[]; right: (c: CustomerOverview) => React.ReactNode; empty: string; more: string;
}) {
  return (
    <section className="card p-4 sm:px-5" aria-label={title}>
      <div className="mb-1 flex items-center">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        <Link href={more} className="ml-auto flex items-center text-sm text-white/80 hover:text-white">
          View all <Icon name="chevron" width={16} height={16} />
        </Link>
      </div>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-white/60">{empty}</p>
      ) : (
        <ul>
          {rows.map((c) => (
            <li key={c.id} className="border-b border-white/12 last:border-0">
              <Link href={`/customers/${c.id}`} className="flex items-center gap-3 py-2.5 hover:opacity-85">
                <Avatar name={c.name} src={c.avatar_url} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm">{c.name}</span>
                  <span className="block truncate text-xs text-white/60">{c.company} · {c.plan_name}</span>
                </span>
                <span className="text-right text-sm">{right(c)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[120px] rounded-3xl" />)}</div>
      <div className="grid gap-4 xl:grid-cols-2"><div className="skeleton h-[420px] rounded-3xl" /><div className="skeleton h-[420px] rounded-3xl" /></div>
    </div>
  );
}
