import { Icon } from "../icons";
import { Sparkline } from "./Sparkline";

type Props = {
  label: string;
  value: string;
  /** Percent change vs the previous period */
  delta: number | null;
  /** true when a rise is bad (churn) */
  invert?: boolean;
  /** Unit for the delta: "%" relative change, or "pp" percentage points */
  unit?: "%" | "pp";
  trend: number[];
  color: string;
  /** What the change is measured against, e.g. "since Nov 20" */
  note: string;
};

export function KpiCard({ label, value, delta, invert, unit = "%", trend, color, note }: Props) {
  const good = delta == null ? true : invert ? delta <= 0 : delta >= 0;
  return (
    <div className="card p-4 sm:p-5">
      <div className="text-sm font-medium text-white/65">{label}</div>
      <div className="mt-2 mb-2 text-[26px] font-semibold tracking-tight sm:text-[28px]">{value}</div>
      <div className="flex items-end justify-between gap-2">
        <span className="flex flex-wrap items-center gap-1.5 text-xs text-white/60">
          {delta != null && (
            <span className={`chip ${good ? "text-good" : "text-bad"}`}>
              <Icon name={delta >= 0 ? "arrowUp" : "arrowDown"} width={12} height={12} strokeWidth={2.4} />
              {Math.abs(delta).toFixed(1)}{unit === "pp" ? " pp" : "%"}
            </span>
          )}
          <span className="whitespace-nowrap">{note}</span>
        </span>
        <Sparkline values={trend} color={color} label={`${label} trend`} />
      </div>
    </div>
  );
}
