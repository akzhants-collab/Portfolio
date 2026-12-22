import type { PlanBreakdown } from "@/lib/database.types";
import { count, money } from "@/lib/format";

// Fixed order: Starter, Growth, Scale, Enterprise (checked with the palette validator on the glass surface)
export const PLAN_COLORS: Record<string, string> = {
  starter: "#30a8d0",
  growth: "#0a84ff",
  scale: "#c060f0",
  enterprise: "#d9730d",
};

export function PlansRing({ plans }: { plans: PlanBreakdown[] }) {
  const total = plans.reduce((s, p) => s + p.customers, 0);
  const mrr = plans.reduce((s, p) => s + p.mrr_cents, 0);
  const r = 62, c = 2 * Math.PI * r, gap = 6;
  // where each segment starts along the circle
  const starts = plans.map((_, i) => plans.slice(0, i).reduce((sum, p) => sum + (p.customers / total) * c, 0));

  return (
    <div className="flex items-center gap-5 lg:max-xl:gap-3.5">
      <div className="relative shrink-0">
        <svg viewBox="0 0 160 160" className="size-32 sm:size-36 lg:max-xl:size-28 2xl:size-40" role="img" aria-label="Customers by plan">
          <circle r={r} cx={80} cy={80} fill="none" stroke="rgb(0 0 0 / 0.15)" strokeWidth={16} />
          {plans.map((p, i) => {
            const len = (p.customers / total) * c;
            return (
              <circle key={p.plan_id} r={r} cx={80} cy={80} fill="none" stroke={PLAN_COLORS[p.plan_id] ?? "#fff"}
                      strokeWidth={16} strokeDasharray={`${Math.max(len - gap, 1)} ${c}`}
                      strokeDashoffset={-starts[i]} transform="rotate(-90 80 80)" />
            );
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="text-xl font-semibold sm:text-2xl">{count(total)}</div>
            <div className="text-[11px] text-white/60">customers</div>
          </div>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-2.5 text-sm">
        {plans.map((p) => (
          <li key={p.plan_id} className="flex items-center gap-2.5" title={`${p.name}: ${count(p.customers)} customers, ${money(p.mrr_cents)} MRR`}>
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: PLAN_COLORS[p.plan_id] }} />
            <span className="min-w-0 flex-1 truncate">{p.name}</span>
            <span className="text-white/60 max-sm:hidden lg:max-2xl:hidden">{money(p.mrr_cents)}</span>
            <b className="w-10 text-right">{total ? Math.round((p.customers / total) * 100) : 0}%</b>
          </li>
        ))}
        <li className="flex justify-between border-t border-white/12 pt-2.5 text-white/60">
          <span>Total MRR</span><b className="text-white">{money(mrr)}</b>
        </li>
      </ul>
    </div>
  );
}
