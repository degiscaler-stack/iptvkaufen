"use client";

import { useEffect, useRef } from "react";

export const panel = "rounded-2xl border border-white/10 bg-[#111111]";
export const input = "min-h-10 w-full rounded-lg border border-white/10 bg-black px-3 text-sm text-white placeholder:text-neutral-600 focus-visible:outline-2 focus-visible:outline-[#a6ff00]";
export const button = "min-h-10 rounded-lg border border-white/15 px-3.5 text-sm font-medium text-neutral-200 hover:border-white/30 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#a6ff00]";
export const primary = "min-h-10 rounded-lg bg-[#a6ff00] px-4 text-sm font-semibold text-black hover:brightness-110 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function Heading({ title, note }: { title: string; note: string }) {
  return (
    <header>
      <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">{title}</h1>
      <p className="mt-1 text-sm text-neutral-400">{note}</p>
    </header>
  );
}

export function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className={`${panel} min-w-0 p-4 sm:p-5`}>
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      {note ? <p className="mt-0.5 text-xs text-neutral-500">{note}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Stat({ label, value, sub, accent }: { label: string; value: React.ReactNode; sub?: string; accent?: boolean }) {
  return (
    <div className={`${panel} p-4 ${accent ? "border-[#a6ff00]/40" : ""}`}>
      <p className="text-xs text-neutral-400">{label}</p>
      <p className={`mt-1.5 text-2xl font-bold ${accent ? "text-[#a6ff00]" : "text-white"}`}>{value}</p>
      {sub ? <p className="mt-1 text-xs text-neutral-500">{sub}</p> : null}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-neutral-500">{children}</p>;
}

export function Notice({ tone = "warn", children }: { tone?: "warn" | "error"; children: React.ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${tone === "error" ? "border-red-400/40 bg-red-500/10 text-red-200" : "border-amber-400/30 bg-amber-400/10 text-amber-100"}`}>
      {children}
    </div>
  );
}

export function Loading() {
  return (
    <div className="grid animate-pulse gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
      <span className="sr-only">Loading</span>
      {[0, 1, 2, 3].map((i) => <div key={i} className={`${panel} h-28`} />)}
    </div>
  );
}

export function Table({ caption, head, children, minWidth = 640 }: { caption: string; head: string[]; children: React.ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm" style={{ minWidth }}>
        <caption className="sr-only">{caption}</caption>
        <thead className="text-xs text-neutral-500">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-3 py-2 font-medium first:pl-0 last:pr-0">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-white/5 text-neutral-200 [&_td]:px-3 [&_td]:py-2.5 [&_td:first-child]:pl-0 [&_td:last-child]:pr-0">{children}</tbody>
      </table>
    </div>
  );
}

export function StatusBadge({ status, counted = true }: { status: string; counted?: boolean }) {
  const tone = !counted ? "border-amber-400/30 text-amber-200" : status === "PAID" ? "border-[#a6ff00]/40 text-[#a6ff00]" : status === "REFUNDED" ? "border-red-400/40 text-red-300" : "border-amber-400/30 text-amber-200";
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${tone}`}>{status}{counted ? "" : " · not counted"}</span>;
}

export function Pager({ page, pageCount, total, onPage }: { page: number; pageCount: number; total: number; onPage: (page: number) => void }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 text-xs text-neutral-400">
      <span>{total} total · page {page} of {pageCount}</span>
      <span className="flex gap-2">
        <button type="button" className={button} disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
        <button type="button" className={button} disabled={page >= pageCount} onClick={() => onPage(page + 1)}>Next</button>
      </span>
    </div>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={(e) => { if (e.target === ref.current) onClose(); }} aria-label={title} className="m-auto max-h-[90vh] w-[min(64rem,calc(100vw-1.5rem))] rounded-2xl border border-white/15 bg-[#0d0d0d] p-5 text-neutral-200 backdrop:bg-black/80">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <button type="button" className={button} onClick={() => ref.current?.close()}>Close</button>
      </div>
      {children}
    </dialog>
  );
}

export function Details({ rows }: { rows: Array<[string, React.ReactNode]> }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-neutral-500">{label}</dt>
          <dd className="break-words text-sm">{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
