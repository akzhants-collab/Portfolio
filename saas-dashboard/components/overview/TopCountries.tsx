import type { RevenueByCountry } from "@/lib/database.types";
import { money } from "@/lib/format";

export function TopCountries({ countries, totalCents }: { countries: RevenueByCountry[]; totalCents: number }) {
  const max = Math.max(...countries.map((c) => c.mrr_cents), 1);
  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-4 flex items-center">
        <h2 className="text-[15px] font-semibold">Top countries</h2>
        <span className="ml-auto text-xs text-white/60">Share of MRR</span>
      </div>
      <ul className="space-y-3.5 text-sm">
        {countries.map((c) => (
          <li key={c.country_code} className="flex items-center gap-3" title={`${c.customers} customers · ${money(c.mrr_cents)}`}>
            <span className="w-28 truncate">{c.country}</span>
            <span className="well h-1.5 flex-1 overflow-hidden rounded-full">
              <span className="block h-full rounded-full bg-white" style={{ width: `${(c.mrr_cents / max) * 100}%` }} />
            </span>
            <b className="w-10 text-right">{Math.round((c.mrr_cents / totalCents) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
