"use client";

import { useState } from "react";
import { dateTime, money } from "./format";
import { SaleDialog, SaleTable } from "./records";
import { Report, useReport } from "./Shell";
import { button, Details, Dialog, Empty, Heading, input, Pager, Section, Table } from "./ui";
import type { CustomerDetail, CustomerList } from "./types";

function CustomerBody({ id }: { id: string }) {
  const state = useReport<CustomerDetail>({ view: "customer", id });
  const [sale, setSale] = useState<string | null>(null);
  return (
    <Report state={state}>
      {({ customer }) => (
        <div className="space-y-5">
          <Details rows={[["Name", customer.name], ["E-mail", customer.email], ["Phone", customer.phone ?? "No phone recorded"], ["Germany records", customer.sales.length]]} />
          <SaleTable rows={customer.sales} onOpen={setSale} />
          {sale ? <SaleDialog id={sale} onClose={() => setSale(null)} /> : null}
        </div>
      )}
    </Report>
  );
}

export default function CustomersView() {
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const state = useReport<CustomerList>({ view: "customers", q, page: String(page) });

  return (
    <>
      <Heading title="Customers" note="Germany customers with verified orders. Contact details are shown only as recorded on their sales." />
      <Section title="Customer overview">
        <form className="mb-4 flex gap-2" role="search" onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(draft.trim()); }}>
          <input aria-label="Search customers" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={100} placeholder="Name, e-mail or phone" className={input} />
          <button type="submit" className={button}>Search</button>
        </form>
        <Report state={state}>
          {(data) => (
            <>
              {data.rows.length === 0 ? <Empty>No customers found.</Empty> : (
                <Table caption="Customers" minWidth={860} head={["Name", "E-mail", "Phone", "Verified orders", "Total paid", "Latest order", ""]}>
                  {data.rows.map((c) => (
                    <tr key={`${c.email}-${c.currency}`}>
                      <td>{c.name ?? "—"}</td><td className="break-all">{c.email}</td><td>{c.phone ?? <span className="text-neutral-600">No phone recorded</span>}</td>
                      <td className="tabular-nums">{c.paidOrders}{c.refundedOrders ? <span className="text-xs text-neutral-500"> (+{c.refundedOrders} refunded)</span> : null}</td>
                      <td className="tabular-nums">{money(c.paidCents, c.currency)}</td>
                      <td className="whitespace-nowrap text-xs text-neutral-400">{dateTime(c.latestPaidAt)}</td>
                      <td><button type="button" className={button} onClick={() => setOpen(c.id)}>Orders</button></td>
                    </tr>
                  ))}
                </Table>
              )}
              <Pager page={data.page} pageCount={data.pageCount} total={data.total} onPage={setPage} />
              {data.salesWithoutEmail ? <p className="mt-2 text-xs text-neutral-500">{data.salesWithoutEmail} sale(s) have no recorded e-mail and are not grouped into a customer. They appear under Transactions.</p> : null}
            </>
          )}
        </Report>
      </Section>
      {open ? <Dialog title="Customer" onClose={() => setOpen(null)}><CustomerBody id={open} /></Dialog> : null}
    </>
  );
}
