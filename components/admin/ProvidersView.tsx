"use client";

import { HeldWarning, ProviderRevenue } from "./blocks";
import { money, providerName } from "./format";
import { Report, useAdmin, useReport } from "./Shell";
import { Empty, Heading, Section, Table } from "./ui";
import type { Overview } from "./types";

export default function ProvidersView() {
  const { period } = useAdmin();
  const state = useReport<Overview>({ view: "overview", ...period });
  return (
    <>
      <Heading title="Payment Providers" note="Only providers present in the recorded sales of the selected period." />
      <Report state={state}>
        {(data) => (
          <div className="space-y-5">
            <HeldWarning data={data} />
            <ProviderRevenue data={data} />
            <Section title="Provider comparison">
              {data.providers.length === 0 ? <Empty>No sales in this period.</Empty> : (
                <Table caption="Provider comparison" head={["Provider", "Paid orders", "Gross", "Refunded orders", "Refunds", "Net"]}>
                  {data.providers.map((p) => (
                    <tr key={`${p.provider}-${p.currency}`}><td>{providerName(p.provider)}</td><td className="tabular-nums">{p.paidOrders}</td><td className="tabular-nums">{money(p.grossCents, p.currency)}</td><td className="tabular-nums">{p.refundedOrders}</td><td className="tabular-nums">{money(p.refundCents, p.currency)}</td><td className="tabular-nums">{money(p.netCents, p.currency)}</td></tr>
                  ))}
                </Table>
              )}
            </Section>
            <Section title="Payment methods" note="As recorded on paid sales.">
              {data.methods.length === 0 ? <Empty>No paid sales in this period.</Empty> : (
                <Table caption="Payment methods" head={["Provider", "Method", "Paid orders", "Net"]} minWidth={420}>
                  {data.methods.map((m) => (
                    <tr key={`${m.provider}-${m.method}-${m.currency}`}><td>{providerName(m.provider)}</td><td>{m.method ?? "Not recorded"}</td><td className="tabular-nums">{m.paidOrders}</td><td className="tabular-nums">{money(m.netCents, m.currency)}</td></tr>
                  ))}
                </Table>
              )}
            </Section>
          </div>
        )}
      </Report>
    </>
  );
}
