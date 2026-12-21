"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { Icon } from "../icons";
import { METHODS, RANGES } from "@/lib/payments";

const select = "well appearance-none rounded-full py-2.5 pr-8 pl-4 text-sm outline-none focus:ring-2 focus:ring-white/40 bg-[length:12px] bg-[right_12px_center] bg-no-repeat";
const arrow = { backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")" };

/** Search, payment method and date range. Dropdowns apply at once, search on Enter. */
export function PaymentFilters({ q, method, range, status }: { q: string; method: string; range: string; status: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);

  function apply() {
    const p = new URLSearchParams();
    for (const [k, v] of new FormData(form.current!)) if (v && !(k === "range" && v === "90d")) p.set(k, String(v));
    const s = p.toString();
    router.push(`/payments${s ? `?${s}` : ""}`, { scroll: false });
  }

  return (
    <form ref={form} action="/payments" onSubmit={(e) => { e.preventDefault(); apply(); }} className="flex flex-wrap items-center gap-2">
      {status !== "all" && <input type="hidden" name="status" value={status} />}
      <label className="well flex min-w-56 flex-1 items-center gap-2 rounded-full px-4 py-2.5 text-sm text-white/60 focus-within:ring-2 focus-within:ring-white/40 sm:flex-none">
        <Icon name="search" width={16} height={16} />
        <input name="q" type="search" defaultValue={q} placeholder="Invoice, customer or company" aria-label="Search payments"
               className="w-full bg-transparent text-white placeholder:text-white/55 focus:outline-none" />
      </label>
      <select name="method" defaultValue={method} onChange={apply} aria-label="Payment method" className={select} style={arrow}>
        <option value="">All methods</option>
        {METHODS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
      </select>
      <select name="range" defaultValue={range} onChange={apply} aria-label="Date range" className={select} style={arrow}>
        {RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
      </select>
    </form>
  );
}
