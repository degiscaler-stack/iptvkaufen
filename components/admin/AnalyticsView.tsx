"use client";

import { Definitions, HeldWarning, KpiCards, Packages, PaidVersusPending, ProviderRevenue, Trends } from "./blocks";
import { dayLabel, money } from "./format";
import { Report, useAdmin, useReport } from "./Shell";
import { Empty, Heading, Section, Table } from "./ui";
import type { Overview } from "./types";

export default function AnalyticsView() {
  const { period } = useAdmin();
  const state = useReport<Overview>({ view: "overview", ...period });
  return (
    <>
      <Heading title="Revenue & Analytics" note="Same definitions and day boundaries as the company dashboard." />
      <Report state={state}>
        {(data) => (
          <div className="space-y-5">
            <HeldWarning data={data} />
            <KpiCards data={data} />
            <Trends data={data} show={["net", "orders", "average", "refunds"]} />
            <div className="grid gap-4 xl:grid-cols-2"><ProviderRevenue data={data} /><PaidVersusPending data={data} /></div>
            <Packages data={data} />
            <Section title="Revenue by date" note="Net is paid sales; refunded sales are listed separately and are not part of net. Long ranges are grouped into multi-day buckets.">
              {data.daily.length === 0 ? <Empty>No sales in this period.</Empty> : (
                <Table caption="Revenue by date" head={["Date", "Paid orders", "Net revenue", "Refunds"]} minWidth={420}>
                  {[...data.daily].reverse().map((d) => (
                    <tr key={`${d.day}-${d.currency}`}><td>{dayLabel(d.day)}</td><td className="tabular-nums">{d.paidOrders}</td><td className="tabular-nums">{money(d.netCents, d.currency)}</td><td className="tabular-nums">{money(d.refundCents, d.currency)}</td></tr>
                  ))}
                </Table>
              )}
            </Section>
            <Definitions data={data} />
          </div>
        )}
      </Report>
    </>
  );
}
