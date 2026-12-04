"use client";

import Link from "next/link";
import { Definitions, HeldWarning, KpiCards, Packages, ProviderRevenue, Trends } from "./blocks";
import { dateTime, money, providerName } from "./format";
import { Report, useAdmin, useReport } from "./Shell";
import { Empty, Heading, Section, Table } from "./ui";
import type { Overview } from "./types";

export default function OverviewView() {
  const { period } = useAdmin();
  const state = useReport<Overview>({ view: "overview", ...period });
  return (
    <>
      <Heading title="Dashboard" note="Germany market · verified sales recorded by DegiScaler." />
      <Report state={state}>
        {(data) => (
          <div className="space-y-5">
            <HeldWarning data={data} />
            <KpiCards data={data} />
            <Trends data={data} />
            <div className="grid gap-4 xl:grid-cols-2"><ProviderRevenue data={data} /><Packages data={data} /></div>
            <Section title="Recent transactions" note="Newest paid sales in the selected period.">
              {data.recent.length === 0 ? <Empty>No verified transactions in this period.</Empty> : (
                <Table caption="Recent transactions" head={["Payment date", "Package", "Provider", "Amount"]} minWidth={520}>
                  {data.recent.map((r) => (
                    <tr key={r.id}><td className="whitespace-nowrap text-xs text-neutral-400">{dateTime(r.paidAt)}</td><td>{r.productName}</td><td>{providerName(r.provider)}</td><td className="tabular-nums">{money(r.amountCents, r.currency)}</td></tr>
                  ))}
                </Table>
              )}
              <p className="mt-3 text-xs"><Link href="/admin/transactions" prefetch={false} className="text-[#a6ff00] underline">All transactions</Link></p>
            </Section>
            <Definitions data={data} />
          </div>
        )}
      </Report>
    </>
  );
}
