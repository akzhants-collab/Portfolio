import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "../PageHeader";
import { Avatar } from "../Avatar";
import { StatusBadge } from "../StatusBadge";
import { Icon } from "../icons";
import { DataError } from "../DataError";
import { Filters } from "./Filters";
import { HealthBar } from "./HealthBar";
import {
  PAGE_SIZE, STATUS_TABS, countByStatus, customerSearch, getCountriesInUse, getPlans, listCustomers,
  parseCustomerQuery, type CustomerQuery, type SortKey,
} from "@/lib/customers";
import { count, money, shortDate } from "@/lib/format";

type Search = Promise<Record<string, string | string[] | undefined>>;

/** The customer list. Used by /customers and by every route that opens a panel next to it. */
export function CustomersList({ searchParams, selectedId }: { searchParams: Search; selectedId?: Promise<string> }) {
  return (
    <>
      <PageHeader title="Customers">
        <Suspense fallback={null}>
          <AddButton searchParams={searchParams} />
        </Suspense>
      </PageHeader>
      <Suspense fallback={<ListSkeleton />}>
        <List searchParams={searchParams} selectedId={selectedId} />
      </Suspense>
    </>
  );
}

async function AddButton({ searchParams }: { searchParams: Search }) {
  const query = parseCustomerQuery(await searchParams);
  return (
    <Link href={`/customers/new${customerSearch(query)}`} scroll={false}
          aria-label="Add customer"
          className="flex items-center gap-1.5 rounded-full bg-accent p-2.5 text-sm font-semibold whitespace-nowrap hover:brightness-110 md:px-4">
      <Icon name="plus" width={18} height={18} strokeWidth={2.4} /> <span className="hidden md:inline">Add customer</span>
    </Link>
  );
}

async function List({ searchParams, selectedId }: { searchParams: Search; selectedId?: Promise<string> }) {
  const query = parseCustomerQuery(await searchParams);
  const selected = selectedId ? await selectedId : undefined;

  let data;
  try {
    data = await Promise.all([listCustomers(query), countByStatus(), getPlans(), getCountriesInUse()]);
  } catch (e) {
    return <DataError error={e} />;
  }
  const [{ rows, total }, counts, plans, countries] = data;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const search = customerSearch(query);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <nav aria-label="Status" className="flex max-w-full overflow-x-auto rounded-full bg-black/15 p-[3px]">
          {STATUS_TABS.map((t) => {
            const on = query.status === t.id;
            return (
              <Link key={t.id} href={`/customers${customerSearch(query, { status: t.id, page: 1 })}`} scroll={false}
                    aria-current={on ? "true" : undefined}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors
                      ${on ? "bg-white/25 text-white" : "text-white/60 hover:text-white"}`}>
                {t.label} <span className="text-xs text-white/50">{count(counts[t.id])}</span>
              </Link>
            );
          })}
        </nav>
        <Filters q={query.q} plan={query.plan} country={query.country} sort={query.sort} dir={query.dir} status={query.status}
                 plans={plans.map((p) => ({ value: p.id, label: p.name }))}
                 countries={countries.map((c) => ({ value: c.country_code, label: c.country }))} />
      </div>

      <div className="card @container overflow-hidden px-2 py-1 sm:px-3">
        {rows.length === 0 ? (
          <div className="grid min-h-60 place-items-center p-8 text-center">
            <div>
              <p className="font-semibold">No customers match these filters</p>
              <Link href="/customers" className="mt-2 inline-block text-sm text-white/70 underline underline-offset-4">Clear filters</Link>
            </div>
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-white/60">
                <Th query={query} sort="name">Customer</Th>
                <th className="hidden px-3 py-3 font-medium @xl:table-cell">Plan</th>
                <Th query={query} sort="mrr" className="text-right">MRR</Th>
                <Th query={query} sort="health" className="hidden @3xl:table-cell">Health</Th>
                <th className="hidden px-3 py-3 font-medium @lg:table-cell">Status</th>
                <Th query={query} sort="ltv" className="hidden text-right @4xl:table-cell">Lifetime value</Th>
                <Th query={query} sort="created" className="hidden text-right @2xl:table-cell">Since</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const on = c.id === selected;
                return (
                  <tr key={c.id} className={`relative border-t border-white/10 transition-colors hover:bg-white/8 ${on ? "bg-white/15" : ""}`}>
                    <td className="px-3 py-2.5">
                      <Link href={`/customers/${c.id}${search}`} scroll={false} aria-current={on ? "true" : undefined}
                            className="flex items-center gap-3 after:absolute after:inset-0 focus:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-white/50">
                        <Avatar name={c.name} src={c.avatar_url} size={32} />
                        <span className="min-w-0">
                          <span className="block truncate">{c.name}</span>
                          <span className="block truncate text-xs text-white/60">{c.company} · {c.country}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="hidden px-3 py-2.5 text-white/75 @xl:table-cell">
                      {c.plan_name}
                      {c.billing_interval === "year" && <span className="ml-1.5 text-xs text-white/50">yearly</span>}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold">{c.mrr_cents ? money(c.mrr_cents) : <span className="text-white/45">—</span>}</td>
                    <td className="hidden px-3 py-2.5 @3xl:table-cell"><HealthBar value={c.health_score} /></td>
                    <td className="hidden px-3 py-2.5 @lg:table-cell">{c.status && <StatusBadge status={c.status} />}</td>
                    <td className="hidden px-3 py-2.5 text-right text-white/75 @4xl:table-cell">{money(c.ltv_cents)}</td>
                    <td className="hidden px-3 py-2.5 text-right text-white/60 @2xl:table-cell">{shortDate(c.created_at)}, {new Date(c.created_at).getUTCFullYear()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-white/65">
        <span>
          {total === 0 ? "0 customers" : `${(query.page - 1) * PAGE_SIZE + 1}–${Math.min(query.page * PAGE_SIZE, total)} of ${count(total)}`}
        </span>
        <span className="flex gap-2">
          <PageLink query={query} page={query.page - 1} disabled={query.page <= 1}>Previous</PageLink>
          <PageLink query={query} page={query.page + 1} disabled={query.page >= pages}>Next</PageLink>
        </span>
      </div>
    </div>
  );
}

function Th({ query, sort, className = "", children }: { query: CustomerQuery; sort: SortKey; className?: string; children: React.ReactNode }) {
  const on = query.sort === sort;
  const dir = on && query.dir === "desc" ? "asc" : "desc";
  return (
    <th className={`px-3 py-3 font-medium ${className}`} aria-sort={on ? (query.dir === "asc" ? "ascending" : "descending") : undefined}>
      <Link href={`/customers${customerSearch(query, { sort, dir, page: 1 })}`} scroll={false}
            className={`inline-flex items-center gap-1 hover:text-white ${on ? "text-white" : ""}`}>
        {children}
        {on && <Icon name={query.dir === "asc" ? "arrowUp" : "arrowDown"} width={12} height={12} strokeWidth={2.4} />}
      </Link>
    </th>
  );
}

function PageLink({ query, page, disabled, children }: { query: CustomerQuery; page: number; disabled: boolean; children: React.ReactNode }) {
  const cls = "rounded-full px-4 py-2 font-medium";
  if (disabled) return <span className={`${cls} bg-white/5 text-white/35`} aria-disabled="true">{children}</span>;
  return <Link href={`/customers${customerSearch(query, { page })}`} scroll={false} className={`${cls} bg-white/12 text-white hover:bg-white/20`}>{children}</Link>;
}

function ListSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-10 w-full max-w-2xl rounded-full" />
      <div className="card space-y-3 p-4">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton h-11" />)}
      </div>
    </div>
  );
}
