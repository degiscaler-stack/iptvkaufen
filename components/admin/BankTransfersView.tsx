"use client";

import { dateTime, money, pendingLabel } from "./format";
import { Report, useReport } from "./Shell";
import TransactionList from "./TransactionList";
import { Empty, Heading, Section, StatusBadge, Table } from "./ui";
import type { PendingBank } from "./types";

export default function BankTransfersView() {
  const state = useReport<PendingBank>({ view: "bank" });
  return (
    <>
      <Heading title="Bank Transfers" note="Read-only. Payments are verified only in the DegiScaler admin." />
      <Section title="Pending verification" note="Current state, newest first (up to 200). Not counted as revenue.">
        <Report state={state}>
          {({ pending }) => pending.length === 0 ? <Empty>No pending Germany bank transfers.</Empty> : (
            <Table caption="Pending bank transfers" minWidth={860} head={["Created", "Reference", "Customer", "Package", "Verification", "Amount"]}>
              {pending.map((p) => (
                <tr key={p.id}>
                  <td className="whitespace-nowrap text-xs text-neutral-400">{dateTime(p.createdAt)}</td>
                  <td className="text-xs">{p.reference}</td>
                  <td className="text-xs">{p.customerName ?? "—"}<span className="block text-neutral-400">{p.email ?? "—"}</span><span className="block text-neutral-500">{p.phone ?? "No phone recorded"}</span></td>
                  <td>{p.productName}</td>
                  <td><StatusBadge status={pendingLabel(p.status)} /></td>
                  <td className="tabular-nums">{money(p.amountCents, p.currency)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Report>
      </Section>
      <TransactionList bankOnly title="Paid bank transfers" note="Selected period. A row is counted only after administrator verification." />
    </>
  );
}
