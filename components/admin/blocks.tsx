"use client";

import { BarChart, HBars } from "./charts";
import { dayLabel, money, pendingLabel, providerName } from "./format";
import { Empty, Notice, Section, Stat, Table } from "./ui";
import type { Overview } from "./types";

export function HeldWarning({ data }: { data: Overview }) {
  if (!data.heldForReview) return null;
  return <Notice>{data.heldForReview} Polar sale(s) in this period are held for review and are not included here. The DegiScaler dashboard may verify them with Polar and count them; this dashboard never contacts a payment provider.</Notice>;
}

export function KpiCards({ data }: { data: Overview }) {
  const currencies = [...new Set([...data.kpis.map((k) => k.currency), ...data.pending.map((p) => p.currency)])];
  if (currencies.length === 0) currencies.push("EUR");
  return (
    <>
      {currencies.map((currency) => {
        const k = data.kpis.find((x) => x.currency === currency);
        const pending = data.pending.filter((p) => p.currency === currency);
        return (
          <div key={currency} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Stat accent label="Net collected revenue" value={money(k?.netCents ?? 0, currency)} sub="Gross minus refunds. Not profit." />
            <Stat label="Gross payment volume" value={money(k?.grossCents ?? 0, currency)} sub="Paid + refunded sales" />
            <Stat label="Paid orders" value={k?.paidOrders ?? 0} />
            <Stat label="Average order value" value={k?.averageOrderCents == null ? "—" : money(k.averageOrderCents, currency)} />
            <Stat label="Refunds" value={money(k?.refundCents ?? 0, currency)} sub={`${k?.refundedOrders ?? 0} refunded order(s)`} />
            <Stat label="Pending bank transfers (now)" value={pending.reduce((n, p) => n + p.count, 0)} sub={`${money(pending.reduce((n, p) => n + p.amountCents, 0), currency)} not counted as revenue`} />
          </div>
        );
      })}
    </>
  );
}

export function Trends({ data, show = ["net", "orders"] }: { data: Overview; show?: Array<"net" | "orders" | "average" | "refunds"> }) {
  const currencies = [...new Set(data.daily.map((d) => d.currency))];
  if (currencies.length === 0) return <Section title="Sales trend"><Empty>No sales in this period.</Empty></Section>;
  const series = (currency: string, pick: (d: Overview["daily"][number]) => number) => {
    const byDay = new Map(data.daily.filter((d) => d.currency === currency).map((d) => [d.day, pick(d)]));
    return data.bucketDays.map((day) => ({ label: dayLabel(day), value: byDay.get(day) ?? 0 }));
  };
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {currencies.flatMap((c) => [
        show.includes("net") ? <BarChart key={`${c}n`} title={`Net revenue per day (${c})`} points={series(c, (d) => d.netCents)} format={(v) => money(v, c)} /> : null,
        show.includes("orders") ? <BarChart key={`${c}o`} title={`Paid orders per day (${c})`} points={series(c, (d) => d.paidOrders)} format={String} /> : null,
        show.includes("average") ? <BarChart key={`${c}a`} title={`Average order value per day (${c})`} points={series(c, (d) => (d.paidOrders ? Math.round(d.netCents / d.paidOrders) : 0))} format={(v) => money(v, c)} /> : null,
        show.includes("refunds") ? <BarChart key={`${c}r`} title={`Refunds per day (${c})`} points={series(c, (d) => d.refundCents)} format={(v) => money(v, c)} color="#e06666" /> : null,
      ])}
    </div>
  );
}

export function ProviderRevenue({ data }: { data: Overview }) {
  return (
    <Section title="Revenue by payment provider" note="Net collected, recorded providers only.">
      <HBars rows={data.providers.map((p) => ({ label: `${providerName(p.provider)} (${p.currency})`, value: p.netCents, display: money(p.netCents, p.currency), sub: `${p.paidOrders} paid` }))} />
    </Section>
  );
}

export function Packages({ data }: { data: Overview }) {
  return (
    <Section title="Best-selling packages" note="Paid sales, ranked by net revenue.">
      <HBars rows={data.packages.slice(0, 12).map((p) => ({ label: p.currency === "EUR" ? p.productName : `${p.productName} (${p.currency})`, value: p.netCents, display: money(p.netCents, p.currency), sub: `${p.orders} order(s)` }))} />
    </Section>
  );
}

export function PaidVersusPending({ data }: { data: Overview }) {
  const rows = [
    ...data.kpis.map((k) => ({ key: `paid-${k.currency}`, label: `Paid in period (${k.currency})`, count: k.paidOrders, cents: k.netCents, currency: k.currency })),
    ...data.pending.map((p) => ({ key: `${p.status}-${p.currency}`, label: `${pendingLabel(p.status)} (now, ${p.currency})`, count: p.count, cents: p.amountCents, currency: p.currency })),
  ];
  return (
    <Section title="Paid versus pending" note="Pending bank transfers are never counted as revenue.">
      {rows.length === 0 ? <Empty>Nothing paid or pending.</Empty> : (
        <Table caption="Paid versus pending" head={["State", "Transactions", "Amount"]} minWidth={360}>
          {rows.map((r) => <tr key={r.key}><td>{r.label}</td><td className="tabular-nums">{r.count}</td><td className="tabular-nums">{money(r.cents, r.currency)}</td></tr>)}
        </Table>
      )}
    </Section>
  );
}

export function Definitions({ data }: { data: Overview }) {
  return (
    <details className="text-xs leading-5 text-neutral-500">
      <summary className="cursor-pointer text-neutral-400">How these numbers are defined</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5">{data.definitions.map((d) => <li key={d}>{d}</li>)}</ul>
    </details>
  );
}
