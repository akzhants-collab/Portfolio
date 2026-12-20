import { AT_RISK_BELOW } from "@/lib/customers";

export function HealthBar({ value }: { value: number }) {
  const color = value >= AT_RISK_BELOW ? "bg-good" : value >= 40 ? "bg-warn" : "bg-bad";
  return (
    <span className="flex items-center gap-2" title={`Health score ${value} of 100`}>
      <span className="well h-1.5 w-16 overflow-hidden rounded-full">
        <span className={`block h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </span>
      <span className="w-6 text-xs text-white/65">{value}</span>
    </span>
  );
}
