import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { DataError } from "@/components/DataError";
import { Icon } from "@/components/icons";
import { getAllCountries, getCohorts } from "@/lib/queries";
import { count, money } from "@/lib/format";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  return (
    <>
      <PageHeader title="Reports" />
      <div className="space-y-4">
        <Suspense fallback={<div className="skeleton h-[520px] rounded-3xl" />}>
          <Cohorts />
        </Suspense>
        <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
          <Suspense fallback={<div className="skeleton h-[420px] rounded-3xl" />}>
            <Countries />
          </Suspense>
          <Exports />
        </div>
      </div>
    </>
  );
}

const MONTHS = 12;
/** Retention is high for most cohorts, so the color scale starts at 50% to show the differences */
const FLOOR = 50;
const shade = (pct: number) => `rgb(10 132 255 / ${(0.1 + 0.85 * Math.max(0, (pct - FLOOR) / (100 - FLOOR))).toFixed(2)})`;
const short = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

async function Cohorts() {
  await connection();
  let rows;
  try {
    rows = await getCohorts(MONTHS);
  } catch (e) {
    return <DataError error={e} />;
  }
  const cohorts = [...new Set(rows.map((r) => r.cohort))];
  const cell = new Map(rows.map((r) => [`${r.cohort}|${r.month_number}`, r]));
  const avg = Array.from({ length: MONTHS }, (_, m) => {
    const vals = cohorts.map((c) => cell.get(`${c}|${m}`)).filter((r) => r != null);
    const size = vals.reduce((s, r) => s + r.cohort_size, 0);
    return size ? (100 * vals.reduce((s, r) => s + r.retained, 0)) / size : null;
  });

  return (
    <section className="card p-4 sm:p-5" aria-labelledby="cohort-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="cohort-title" className="text-[15px] font-semibold">Customer retention by cohort</h2>
          <p className="text-sm text-white/60">Share of customers who started paying in a month and are still paying N months later</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/65" aria-hidden="true">
          {FLOOR}% or less
          <span className="h-2.5 w-28 rounded-full" style={{ background: "linear-gradient(90deg, rgb(10 132 255 / 0.1), rgb(10 132 255 / 0.95))" }} />
          100%
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-separate border-spacing-[3px] text-center text-xs">
          <thead>
            <tr className="text-white/60">
              <th className="px-2 py-1.5 text-left font-medium">Cohort</th>
              <th className="px-2 py-1.5 text-right font-medium">Customers</th>
              {avg.map((_, m) => <th key={m} className="px-1 py-1.5 font-medium">{m === 0 ? "Start" : `M${m}`}</th>)}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((c) => {
              const size = cell.get(`${c}|0`)?.cohort_size ?? 0;
              return (
                <tr key={c}>
                  <th className="px-2 py-1.5 text-left font-normal whitespace-nowrap text-white/80">{short(c)}</th>
                  <td className="px-2 py-1.5 text-right text-white/80">{count(size)}</td>
                  {avg.map((_, m) => {
                    const r = cell.get(`${c}|${m}`);
                    if (!r) return <td key={m} />;
                    return (
                      <td key={m} className="rounded-md px-1 py-1.5 font-medium" title={`${r.retained} of ${r.cohort_size} customers`}
                          style={{ background: shade(r.retained_pct) }}>
                        {Math.round(r.retained_pct)}%
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            <tr>
              <th className="px-2 pt-3 text-left font-semibold">Average</th>
              <td />
              {avg.map((v, m) => <td key={m} className="pt-3 font-semibold">{v == null ? "" : `${Math.round(v)}%`}</td>)}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

async function Countries() {
  await connection();
  let rows;
  try {
    rows = await getAllCountries();
  } catch (e) {
    return <DataError error={e} />;
  }
  const total = rows.reduce((s, r) => s + r.mrr_cents, 0);
  const max = Math.max(...rows.map((r) => r.mrr_cents), 1);
  return (
    <section className="card p-4 sm:p-5" aria-labelledby="countries-title">
      <h2 id="countries-title" className="text-[15px] font-semibold">Revenue by country</h2>
      <p className="mb-3 text-sm text-white/60">Current MRR and paying customers</p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-right text-xs text-white/60">
            <th className="py-2 text-left font-medium">Country</th>
            <th className="hidden py-2 font-medium sm:table-cell"><span className="sr-only">Share</span></th>
            <th className="py-2 pl-3 font-medium">Customers</th>
            <th className="py-2 font-medium">MRR</th>
            <th className="py-2 font-medium">Share</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.country_code} className="border-t border-white/10 text-right">
              <th className="py-2 text-left font-normal">{r.country}</th>
              <td className="hidden w-[30%] py-2 pl-4 sm:table-cell">
                <div className="well h-2 overflow-hidden rounded-full">
                  <div className="h-full rounded-full bg-white/80" style={{ width: `${(100 * r.mrr_cents) / max}%` }} />
                </div>
              </td>
              <td className="py-2 pl-3 text-white/75">{count(r.customers)}</td>
              <td className="py-2 pl-3 font-semibold">{money(r.mrr_cents)}</td>
              <td className="py-2 pl-3 text-white/65">{total ? ((100 * r.mrr_cents) / total).toFixed(1) : "0"}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const EXPORTS = [
  { name: "customers", title: "Customers", text: "Every customer with plan, status, MRR, lifetime value and health score" },
  { name: "payments", title: "Payments", text: "Every invoice: date, customer, method, status and amount" },
  { name: "mrr", title: "MRR by month", text: "New, expansion, contraction and churned MRR for each month" },
];

function Exports() {
  return (
    <section className="card p-4 sm:p-5" aria-labelledby="exports-title">
      <h2 id="exports-title" className="text-[15px] font-semibold">Export data</h2>
      <p className="mb-3 text-sm text-white/60">CSV files that open in Excel, Numbers or Google Sheets. Amounts are in US dollars.</p>
      <ul className="space-y-2.5">
        {EXPORTS.map((e) => (
          <li key={e.name}>
            <a href={`/api/export/${e.name}`} download
               className="flex items-center gap-3 rounded-2xl bg-black/15 px-4 py-3 transition-colors hover:bg-white/12">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/14"><Icon name="download" width={18} height={18} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{e.title}.csv</span>
                <span className="block text-xs text-white/60">{e.text}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
