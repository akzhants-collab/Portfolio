"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { Icon } from "../icons";

type Option = { value: string; label: string };

/** Search box and dropdowns. Changing a dropdown applies it at once; search applies on Enter. */
export function Filters({ q, plan, country, sort, dir, status, plans, countries }: {
  q: string; plan: string; country: string; sort: string; dir: string; status: string;
  plans: Option[]; countries: Option[];
}) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);

  function apply() {
    const data = new FormData(form.current!);
    const p = new URLSearchParams();
    for (const [k, v] of data) if (v && !(k === "sort" && v === "created") && !(k === "dir" && v === "desc")) p.set(k, String(v));
    const s = p.toString();
    router.push(`/customers${s ? `?${s}` : ""}`, { scroll: false });
  }

  const select = "well appearance-none rounded-full py-2.5 pr-8 pl-4 text-sm outline-none focus:ring-2 focus:ring-white/40 bg-[length:12px] bg-[right_12px_center] bg-no-repeat";
  const arrow = { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")" };

  return (
    <form ref={form} action="/customers" onSubmit={(e) => { e.preventDefault(); apply(); }}
          className="flex flex-wrap items-center gap-2">
      {status !== "all" && <input type="hidden" name="status" value={status} />}
      <input type="hidden" name="dir" value={dir} />
      <label className="well flex min-w-56 flex-1 items-center gap-2 rounded-full px-4 py-2.5 text-sm text-white/60 focus-within:ring-2 focus-within:ring-white/40 sm:flex-none">
        <Icon name="search" width={16} height={16} />
        <input name="q" type="search" defaultValue={q} placeholder="Name, company or email" aria-label="Search customers"
               className="w-full bg-transparent text-white placeholder:text-white/55 focus:outline-none" />
      </label>
      <select name="plan" defaultValue={plan} onChange={apply} aria-label="Plan" className={select} style={arrow}>
        <option value="">All plans</option>
        {plans.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <select name="country" defaultValue={country} onChange={apply} aria-label="Country" className={select} style={arrow}>
        <option value="">All countries</option>
        {countries.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <select name="sort" defaultValue={sort} onChange={apply} aria-label="Sort by" className={select} style={arrow}>
        <option value="created">Newest</option>
        <option value="name">Name</option>
        <option value="mrr">MRR</option>
        <option value="ltv">Lifetime value</option>
        <option value="health">Health</option>
      </select>
    </form>
  );
}
