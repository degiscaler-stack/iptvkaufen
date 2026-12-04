"use client";

import { dateTime, money, providerName } from "./format";
import { Report, useReport } from "./Shell";
import { Details, Dialog, StatusBadge, Table } from "./ui";
import type { Sale } from "./types";

export const refundStatus = (status: string) => (status === "REFUNDED" ? "Refunded" : "Not refunded");

export function SaleTable({ rows, onOpen }: { rows: Sale[]; onOpen: (id: string) => void }) {
  return (
    <Table caption="Transactions" minWidth={980} head={["Payment date", "Transaction / order", "Customer", "Package", "Provider / method", "Status", "Market", "Amount"]}>
      {rows.map((r) => (
        <tr key={r.id}>
          <td className="whitespace-nowrap text-xs text-neutral-400">{dateTime(r.paidAt)}</td>
          <td className="max-w-52 break-all text-xs">{r.transactionId}<span className="block text-neutral-500">{r.orderId ?? "No order ID"}</span></td>
          <td className="text-xs">{r.customerName ?? "—"}<span className="block text-neutral-400">{r.email ?? "—"}</span><span className="block text-neutral-500">{r.phone ?? "No phone recorded"}</span></td>
          <td>{r.productName}{r.quantity > 1 ? ` × ${r.quantity}` : ""}</td>
          <td className="text-xs">{providerName(r.provider)}<span className="block text-neutral-500">{r.paymentMethod ?? "—"}</span></td>
          <td><StatusBadge status={r.status} counted={r.counted} /><span className="mt-1 block text-[11px] text-neutral-500">{refundStatus(r.status)}</span></td>
          <td className="text-xs">{r.market}</td>
          <td className="whitespace-nowrap text-right tabular-nums">{money(r.amountCents, r.currency)}<button type="button" className="mt-1 block w-full text-right text-xs text-[#a6ff00] underline" onClick={() => onOpen(r.id)}>Details</button></td>
        </tr>
      ))}
    </Table>
  );
}

function SaleBody({ id }: { id: string }) {
  const state = useReport<{ sale: Sale }>({ view: "transaction", id });
  return (
    <Report state={state}>
      {({ sale }) => (
        <Details rows={[
          ["Transaction ID", sale.transactionId], ["Order ID", sale.orderId], ["Customer name", sale.customerName], ["Customer e-mail", sale.email],
          ["Customer phone", sale.phone], ["Recorded country", sale.country], ["Package", sale.productName], ["Quantity", sale.quantity],
          ["Amount", money(sale.amountCents, sale.currency)], ["Currency", sale.currency], ["Payment provider", providerName(sale.provider)],
          ["Payment method", sale.paymentMethod], ["Payment status", <StatusBadge key="s" status={sale.status} counted={sale.counted} />],
          ["Refund status", refundStatus(sale.status)], ["Payment date", dateTime(sale.paidAt)], ["Market", `${sale.market} (${sale.attribution})`],
        ]} />
      )}
    </Report>
  );
}

export function SaleDialog({ id, onClose }: { id: string; onClose: () => void }) {
  return <Dialog title="Transaction details" onClose={onClose}><SaleBody id={id} /></Dialog>;
}
