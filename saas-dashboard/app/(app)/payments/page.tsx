import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { KpiCard } from "@/components/overview/KpiCard";
import { Avatar } from "@/components/Avatar";
import { StatusBadge } from "@/components/StatusBadge";
import { DataError } from "@/components/DataError";
import { Icon } from "@/components/icons";
import { PaymentFilters } from "@/components/payments/PaymentFilters";
import { PaymentActions } from "@/components/payments/PaymentActions";
import {
  METHODS, PAYMENTS_PAGE_SIZE, PAYMENT_TABS, countPaymentsByStatus, getCashByMonth, listPayments, parsePaymentQuery,
  paymentSearch, type PaymentQuery,
} from "@/lib/payments";
import { getUser } from "@/lib/supabase/server";
import { count, money, money2, monthYear } from "@/lib/format";

export const metadata: Metadata = { title: "Payments" };

type Search = PageProps<"/payments">["searchParams"];

export default function PaymentsPage({ searchParams }: PageProps<"/payments">) {
  return (
    <>
      <PageHeader title="Payments">
        <a href="/api/export/payments" download
           className="flex items-center gap-1.5 rounded-full bg-white/12 p-2.5 text-sm font-medium whitespace-nowrap hover:bg-white/20 md:px-4">
          <Icon name="download" width={17} height={17} /> <span className="hidden md:inline">Export CSV</span>
        </a>
      </PageHeader>
      <div className="space-y-4">
        <Suspense fallback={<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[132px] rounded-3xl" />)}</div>}>
          <MonthCards />
        </Suspense>
        <Suspense fallback={<div className="skeleton h-[520px] rounded-3xl" />}>
          <PaymentList searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function MonthCards() {
  await connection();
  let months;
  try {
    months = await getCashByMonth(13);
  } catch (e) {
    return <DataError error={e} />;
  }
  const now = months[months.length - 1];
  const prev = months[months.length - 2];
  if (!now) return null;
  const rate = (m: typeof now) => (m.paid_count + m.failed_count ? (100 * m.paid_count) / (m.paid_count + m.failed_count) : 100);
  // This month is not over yet, so amounts are shown next to last month's total instead of as a change
  const prevName = prev ? new Date(prev.month).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }) : "";
  const note = prev ? `vs ${prevName}` : "";
  const was = (v: string) => (prev ? `${prevName}: ${v}` : "");
  const trend = (f: (m: typeof now) => number) => months.slice(-12).map(f);

  return (
    <section aria-label={`Payments in ${monthYear(new Date(now.month))}`} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard label="Collected this month" value={money(now.collected_cents)} delta={null}
               trend={trend((m) => m.collected_cents)} color="#ffffff" note={was(money(prev?.collected_cents ?? 0))} />
      <KpiCard label="Refunded this month" value={money(now.refunded_cents)} delta={null}
               trend={trend((m) => m.refunded_cents)} color="#ffb4ab" note={was(money(prev?.refunded_cents ?? 0))} />
      <KpiCard label="Failed this month" value={count(now.failed_count)} delta={null}
               trend={trend((m) => m.failed_count)} color="#ffe27a" note={`${money(now.failed_cents)} not collected`} />
      <KpiCard label="Payment success rate" value={`${rate(now).toFixed(1)}%`} delta={prev ? rate(now) - rate(prev) : null} unit="pp"
               trend={trend(rate)} color="#7cf29a" note={note} />
    </section>
  );
}

async function PaymentList({ searchParams }: { searchParams: Search }) {
  const query = parsePaymentQuery(await searchParams);
  let data;
  try {
    data = await Promise.all([listPayments(query), countPaymentsByStatus(query), getUser().catch(() => null)]);
  } catch (e) {
    return <DataError error={e} />;
  }
  const [{ rows, total }, counts, user] = data;
  const pages = Math.max(1, Math.ceil(total / PAYMENTS_PAGE_SIZE));
  const methodName = (id: string) => METHODS.find((m) => m.id === id)?.label ?? id;
  const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <nav aria-label="Status" className="flex max-w-full overflow-x-auto rounded-full bg-black/15 p-[3px]">
          {PAYMENT_TABS.map((t) => {
            const on = query.status === t.id;
            return (
              <Link key={t.id} href={`/payments${paymentSearch(query, { status: t.id, page: 1 })}`} scroll={false}
                    aria-current={on ? "true" : undefined}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors
                      ${on ? "bg-white/25 text-white" : "text-white/60 hover:text-white"}`}>
                {t.label} <span className="text-xs text-white/50">{count(counts[t.id])}</span>
              </Link>
            );
          })}
        </nav>
        <PaymentFilters q={query.q} method={query.method} range={query.range} status={query.status} />
      </div>

      <div className="card @container overflow-hidden px-2 py-1 sm:px-3">
        {rows.length === 0 ? (
          <div className="grid min-h-60 place-items-center p-8 text-center">
            <div>
              <p className="font-semibold">No payments match these filters</p>
              <Link href="/payments" className="mt-2 inline-block text-sm text-white/70 underline underline-offset-4">Clear filters</Link>
            </div>
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-white/60">
                <th className="px-3 py-3 font-medium">Customer</th>
                <th className="hidden px-3 py-3 font-medium @2xl:table-cell">Invoice</th>
                <th className="hidden px-3 py-3 font-medium @xl:table-cell">Date</th>
                <th className="hidden px-3 py-3 font-medium @4xl:table-cell">Method</th>
                <th className="hidden px-3 py-3 font-medium @lg:table-cell">Status</th>
                <th className="px-3 py-3 text-right font-medium">Amount</th>
                {user && <th className="px-3 py-3 text-right font-medium"><span className="sr-only">Actions</span></th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="relative border-t border-white/10 transition-colors hover:bg-white/8">
                  <td className="px-3 py-2.5">
                    <Link href={`/customers/${p.customer_id}`}
                          className="flex items-center gap-3 after:absolute after:inset-0 focus:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-white/50">
                      <Avatar name={p.customer_name} src={p.avatar_url} size={32} />
                      <span className="min-w-0">
                        <span className="block truncate">{p.customer_name}</span>
                        <span className="block truncate text-xs text-white/60">{p.company}{p.plan_name ? ` · ${p.plan_name}` : ""}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="hidden px-3 py-2.5 font-mono text-xs text-white/70 @2xl:table-cell">{p.invoice_number}</td>
                  <td className="hidden px-3 py-2.5 whitespace-nowrap text-white/70 @xl:table-cell">{longDate(p.created_at)}</td>
                  <td className="hidden px-3 py-2.5 text-white/70 @4xl:table-cell">{methodName(p.method)}</td>
                  <td className="hidden px-3 py-2.5 @lg:table-cell"><StatusBadge status={p.status} /></td>
                  <td className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap ${p.status === "paid" ? "" : "text-white/55"}`}>
                    {p.status === "refunded" ? "−" : ""}{money2(p.amount_cents)}
                  </td>
                  {user && (
                    <td className="px-3 py-2.5 text-right">
                      <PaymentActions key={p.id + p.status} id={p.id} status={p.status} amount={money2(p.amount_cents)} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-white/65">
        <span>
          {total === 0 ? "0 payments" : `${(query.page - 1) * PAYMENTS_PAGE_SIZE + 1}–${Math.min(query.page * PAYMENTS_PAGE_SIZE, total)} of ${count(total)}`}
          {!user && total > 0 && <> · <Link href="/login?next=/payments" className="underline underline-offset-4 hover:text-white">Sign in</Link> to refund or retry</>}
        </span>
        <span className="flex gap-2">
          <PageLink query={query} page={query.page - 1} disabled={query.page <= 1}>Previous</PageLink>
          <PageLink query={query} page={query.page + 1} disabled={query.page >= pages}>Next</PageLink>
        </span>
      </div>
    </div>
  );
}

function PageLink({ query, page, disabled, children }: { query: PaymentQuery; page: number; disabled: boolean; children: React.ReactNode }) {
  const cls = "rounded-full px-4 py-2 font-medium";
  if (disabled) return <span className={`${cls} bg-white/5 text-white/35`} aria-disabled="true">{children}</span>;
  return <Link href={`/payments${paymentSearch(query, { page })}`} scroll={false} className={`${cls} bg-white/12 text-white hover:bg-white/20`}>{children}</Link>;
}
