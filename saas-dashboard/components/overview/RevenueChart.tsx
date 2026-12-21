"use client";

import { useEffect, useRef, useState } from "react";

export type ChartPoint = { at: string; cents: number };

const H = 230, LEFT = 52, BOTTOM = 26, TOP = 10;

const fmtAxis = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 0 });
const fmtValue = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function niceTicks(min: number, max: number, count = 4) {
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(v);
  return ticks;
}

function label(at: string, monthly: boolean) {
  return new Date(at).toLocaleDateString("en-US", monthly ? { month: "short", timeZone: "UTC" } : { month: "short", day: "numeric", timeZone: "UTC" });
}

/** MRR area chart with a dashed forecast and a crosshair tooltip. */
export function RevenueChart({ points, forecast, monthly }: { points: ChartPoint[]; forecast: ChartPoint[]; monthly: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  // Draw in real pixels so text keeps its size on small screens
  const [W, setW] = useState(720);
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const all = [...points, ...forecast];
  const values = all.map((p) => p.cents / 100);
  const ticks = niceTicks(Math.min(...values) * 0.97, Math.max(...values) * 1.02);
  const lo = ticks[0], hi = ticks[ticks.length - 1];
  const plotW = W - LEFT, plotH = H - BOTTOM - TOP;
  const x = (i: number) => LEFT + (i / (all.length - 1)) * plotW;
  const y = (cents: number) => TOP + plotH - ((cents / 100 - lo) / (hi - lo)) * plotH;

  const line = (from: number, pts: ChartPoint[]) =>
    pts.map((p, i) => `${i ? "L" : "M"}${x(from + i).toFixed(1)},${y(p.cents).toFixed(1)}`).join(" ");
  const actual = line(0, points);
  const area = `${actual} L${x(points.length - 1)},${TOP + plotH} L${x(0)},${TOP + plotH} Z`;
  const fc = forecast.length ? line(points.length - 1, [points[points.length - 1], ...forecast]) : "";

  const labelEvery = Math.ceil(all.length / Math.max(3, Math.floor(W / 90)));

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const box = ref.current!.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((px - LEFT) / plotW) * (all.length - 1));
    setHover(Math.max(0, Math.min(all.length - 1, i)));
  }

  const h = hover != null ? all[hover] : null;
  const isForecast = hover != null && hover >= points.length;
  const prev = hover != null && hover > 0 ? all[hover - 1] : null;
  const delta = h && prev ? ((h.cents - prev.cents) / prev.cents) * 100 : null;
  const tipLeft = hover != null ? Math.min(Math.max(x(hover) / W, 0.12), 0.88) : 0;

  return (
    <div className="relative">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="block w-full touch-none select-none" role="img"
           aria-label="Monthly recurring revenue over time" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="mrr-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity={0.32} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={LEFT} x2={W} y1={y(t * 100)} y2={y(t * 100)} stroke="rgb(255 255 255 / 0.12)" />
            <text x={0} y={y(t * 100) + 4} fill="rgb(255 255 255 / 0.6)" fontSize={11}>{fmtAxis.format(t)}</text>
          </g>
        ))}
        {all.map((p, i) => {
          const last = i === all.length - 1;
          const show = i % labelEvery === 0;
          return show ? (
            <text key={p.at} x={x(i)} y={H - 6} fill="rgb(255 255 255 / 0.6)" fontSize={11}
                  textAnchor={last ? "end" : i === 0 ? "start" : "middle"}>
              {label(p.at, monthly)}
            </text>
          ) : null;
        })}
        <path d={area} fill="url(#mrr-fill)" />
        <path d={actual} fill="none" stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {fc && <path d={fc} fill="none" stroke="#64d2ff" strokeWidth={2} strokeDasharray="6 5" strokeLinecap="round" />}
        {hover != null && (
          <>
            <line x1={x(hover)} x2={x(hover)} y1={TOP} y2={TOP + plotH} stroke="rgb(255 255 255 / 0.45)" />
            <circle cx={x(hover)} cy={y(all[hover].cents)} r={6} fill={isForecast ? "#64d2ff" : "#0a84ff"}
                    stroke="#fff" strokeWidth={2.5} />
          </>
        )}
      </svg>
      {h && (
        <div className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-2xl bg-white/92 px-3.5 py-2 text-neutral-900 shadow-lg"
             style={{ left: `${tipLeft * 100}%` }}>
          <div className="text-[11px] text-neutral-500">{label(h.at, false)}{isForecast ? " · forecast" : ""}</div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold">{fmtValue.format(h.cents / 100)}</span>
            {delta != null && (
              <span className={`text-[11px] font-bold ${delta >= 0 ? "text-[#248a3d]" : "text-[#c4302b]"}`}>
                {delta >= 0 ? "+" : ""}{delta.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      )}
      <div className="sr-only">
      <table>
        <caption>MRR by date</caption>
        <tbody>
          {all.map((p, i) => (
            <tr key={p.at}><th>{label(p.at, false)}{i >= points.length ? " (forecast)" : ""}</th><td>{fmtValue.format(p.cents / 100)}</td></tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
