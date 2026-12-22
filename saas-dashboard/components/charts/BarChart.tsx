"use client";

import { useEffect, useRef, useState } from "react";
import { niceTicks } from "../overview/RevenueChart";

export type BarSeries = { label: string; color: string; values: number[] };

const H = 260, LEFT = 56, BOTTOM = 26, TOP = 12, GAP = 2;

const axis = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 0 });
const full = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const signed = (cents: number) => (cents > 0 ? "+" : cents < 0 ? "−" : "") + full.format(Math.abs(cents) / 100);
const monthLabel = (iso: string, long = false) =>
  new Date(iso).toLocaleDateString("en-US", long ? { month: "long", year: "numeric", timeZone: "UTC" } : { month: "short", timeZone: "UTC" });

/**
 * Monthly bars in cents. Positive values stack up from zero and negative values stack down,
 * so gains and losses read on one axis. An optional line (also in cents) marks a total per month.
 */
export function BarChart({ months, series, line, title, signedValues = false }: {
  months: string[]; series: BarSeries[]; line?: { label: string; values: number[] }; title: string; signedValues?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [W, setW] = useState(720);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(ref.current!);
    return () => ro.disconnect();
  }, []);

  const n = months.length;
  const up = months.map((_, i) => series.reduce((s, x) => s + Math.max(0, x.values[i]), 0));
  const down = months.map((_, i) => series.reduce((s, x) => s + Math.min(0, x.values[i]), 0));
  const lineVals = line?.values ?? [];
  const ticks = niceTicks(Math.min(0, ...down, ...lineVals) / 100, Math.max(0, ...up, ...lineVals) / 100);
  const lo = ticks[0], hi = ticks[ticks.length - 1];
  const plotW = W - LEFT, plotH = H - BOTTOM - TOP;
  const y = (cents: number) => TOP + plotH - ((cents / 100 - lo) / (hi - lo)) * plotH;
  const slot = plotW / n;
  const barW = Math.min(36, slot * 0.62);
  const cx = (i: number) => LEFT + slot * (i + 0.5);
  const labelEvery = Math.ceil(n / Math.max(3, Math.floor(plotW / 52)));

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const box = ref.current!.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    setHover(Math.max(0, Math.min(n - 1, Math.floor((px - LEFT) / slot))));
  }

  const tipLeft = hover != null ? Math.min(Math.max(cx(hover) / W, 0.16), 0.84) : 0;
  const fmt = (v: number) => (signedValues ? signed(v) : full.format(v / 100));

  return (
    <div className="relative">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="block w-full touch-none select-none" role="img" aria-label={title}
           onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={LEFT} x2={W} y1={y(t * 100)} y2={y(t * 100)} stroke={t === 0 ? "rgb(255 255 255 / 0.35)" : "rgb(255 255 255 / 0.12)"} />
            <text x={0} y={y(t * 100) + 4} fill="rgb(255 255 255 / 0.6)" fontSize={11}>{axis.format(t)}</text>
          </g>
        ))}
        {hover != null && <rect x={LEFT + slot * hover} y={TOP} width={slot} height={plotH} rx={10} fill="rgb(255 255 255 / 0.08)" />}
        {months.map((m, i) => {
          let top = 0, bottom = 0;
          const segs = series.map((s) => {
            const v = s.values[i];
            if (!v) return null;
            const from = v > 0 ? top : bottom;
            const to = from + v;
            if (v > 0) top = to; else bottom = to;
            const y1 = y(Math.max(from, to)), y2 = y(Math.min(from, to));
            const h = Math.max(1, y2 - y1 - GAP);
            return <rect key={s.label} x={cx(i) - barW / 2} y={v > 0 ? y1 : y1 + GAP} width={barW} height={h} rx={Math.min(4, h / 2)} fill={s.color} />;
          });
          return (
            <g key={m}>
              {segs}
              {i % labelEvery === 0 && (
                <text x={cx(i)} y={H - 6} fill="rgb(255 255 255 / 0.6)" fontSize={11} textAnchor="middle">{monthLabel(m)}</text>
              )}
            </g>
          );
        })}
        {line && (
          <>
            <path d={lineVals.map((v, i) => `${i ? "L" : "M"}${cx(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}
                  fill="none" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
            {lineVals.map((v, i) => (
              <circle key={i} cx={cx(i)} cy={y(v)} r={hover === i ? 6 : 4} fill="#fff" stroke="rgb(0 0 0 / 0.35)" strokeWidth={2} />
            ))}
          </>
        )}
      </svg>
      {hover != null && (
        <div className="pointer-events-none absolute top-0 z-10 min-w-48 -translate-x-1/2 rounded-2xl bg-white/94 px-3.5 py-2.5 text-neutral-900 shadow-lg"
             style={{ left: `${tipLeft * 100}%` }}>
          <div className="mb-1 text-[11px] text-neutral-500">{monthLabel(months[hover], true)}</div>
          {series.map((s) => (
            <div key={s.label} className="flex items-center gap-2 text-xs">
              <span className="size-2.5 rounded-full" style={{ background: s.color }} />
              <span className="flex-1">{s.label}</span>
              <b>{fmt(s.values[hover])}</b>
            </div>
          ))}
          {line && (
            <div className="mt-1 flex items-center gap-2 border-t border-neutral-200 pt-1 text-xs">
              <span className="size-2.5 rounded-full border-2 border-neutral-900" />
              <span className="flex-1">{line.label}</span>
              <b>{fmt(lineVals[hover])}</b>
            </div>
          )}
        </div>
      )}
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead><tr><th>Month</th>{series.map((s) => <th key={s.label}>{s.label}</th>)}{line && <th>{line.label}</th>}</tr></thead>
          <tbody>
            {months.map((m, i) => (
              <tr key={m}><th>{monthLabel(m, true)}</th>{series.map((s) => <td key={s.label}>{fmt(s.values[i])}</td>)}{line && <td>{fmt(lineVals[i])}</td>}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Legend({ items }: { items: { label: string; color: string; line?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-white/75">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-1.5">
          {it.line ? <span className="size-2.5 rounded-full border-2 border-white bg-white/30" /> : <span className="size-2.5 rounded-[3px]" style={{ background: it.color }} />}
          {it.label}
        </li>
      ))}
    </ul>
  );
}
