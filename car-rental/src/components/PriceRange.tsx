"use client";

interface Props {
  min: number;
  max: number;
  value: [number, number];
  onChange: (v: [number, number]) => void;
  step?: number;
}

export default function PriceRange({ min, max, value, onChange, step = 5 }: Props) {
  const [lo, hi] = value;
  const pct = (v: number) => ((v - min) / (max - min)) * 100;

  return (
    <div className="mt-4">
      <div className="relative flex h-5 items-center">
        <div className="absolute inset-x-0 h-1.5 rounded-full bg-zinc-200" />
        <div
          className="absolute h-1.5 rounded-full bg-accent-400"
          style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }}
        />
        <input
          type="range"
          className="range"
          min={min}
          max={max}
          step={step}
          value={lo}
          aria-label="Minimum price"
          onChange={(e) => onChange([Math.min(Number(e.target.value), hi - step), hi])}
        />
        <input
          type="range"
          className="range"
          min={min}
          max={max}
          step={step}
          value={hi}
          aria-label="Maximum price"
          onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo + step)])}
        />
      </div>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-medium text-ink-950">${lo}</span>
        <span className="text-zinc-400">—</span>
        <span className="rounded-lg bg-zinc-100 px-2.5 py-1 font-medium text-ink-950">${hi}</span>
      </div>
    </div>
  );
}
