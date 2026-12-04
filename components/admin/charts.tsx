"use client";

import { useState } from "react";
import { Empty, panel } from "./ui";

export type Point = { label: string; value: number };

/** Single-series daily columns: one axis from zero, per-mark readout on hover/focus, and a table view. */
export function BarChart({ title, points, format, color = "#5a9e00" }: { title: string; points: Point[]; format: (value: number) => string; color?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(0, ...points.map((p) => p.value));
  const shown = active == null ? null : points[active];
  return (
    <figure className={`${panel} min-w-0 p-4 sm:p-5`}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-white">{title}</span>
        <span className="text-xs tabular-nums text-neutral-400" aria-live="polite">{shown ? `${shown.label}: ${format(shown.value)}` : `Peak ${format(max)}`}</span>
      </figcaption>
      {max === 0 ? <div className="mt-4"><Empty>No activity in this period.</Empty></div> : (
        <>
          <div className="mt-4 flex h-40 items-end gap-0.5 border-b border-white/15" onMouseLeave={() => setActive(null)}>
            {points.map((p, i) => (
              <button key={p.label} type="button" aria-label={`${p.label}: ${format(p.value)}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
                className="flex h-full min-w-0 flex-1 items-end justify-center focus-visible:outline-2 focus-visible:outline-white">
                <span className="block w-full max-w-6 rounded-t" style={{ height: p.value ? `max(2px, ${(p.value / max) * 100}%)` : 0, background: color, opacity: active == null || active === i ? 1 : 0.45 }} />
              </button>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-neutral-500">
            <span>{points[0]?.label}</span>
            <span>{points.at(-1)?.label}</span>
          </div>
          <details className="mt-3 text-xs text-neutral-400">
            <summary className="cursor-pointer">View as table</summary>
            <table className="mt-2 w-full text-left"><tbody>
              {points.map((p) => <tr key={p.label} className="border-t border-white/5"><th scope="row" className="py-1 font-normal">{p.label}</th><td className="text-right tabular-nums text-neutral-200">{format(p.value)}</td></tr>)}
            </tbody></table>
          </details>
        </>
      )}
    </figure>
  );
}

/** Horizontal comparison with the value written next to every bar. */
export function HBars({ rows }: { rows: Array<{ label: string; value: number; display: string; sub?: string }> }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) return <Empty>No paid sales in this period.</Empty>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-neutral-200">{r.label}{r.sub ? <span className="ml-2 text-xs text-neutral-500">{r.sub}</span> : null}</span>
            <span className="tabular-nums text-white">{r.display}</span>
          </div>
          <div className="mt-1 h-2 rounded bg-white/5"><div className="h-2 rounded" style={{ width: `${(r.value / max) * 100}%`, background: "#5a9e00" }} /></div>
        </li>
      ))}
    </ul>
  );
}
