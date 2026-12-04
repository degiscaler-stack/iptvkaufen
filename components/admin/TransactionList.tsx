"use client";

import { useState } from "react";
import { Report, useAdmin, useReport } from "./Shell";
import { SaleDialog, SaleTable } from "./records";
import { button, Empty, input, Pager, Section } from "./ui";
import type { SaleList } from "./types";

/** Searchable ledger table. With `bankOnly` it is the paid bank-transfer list. */
export default function TransactionList({ title, note, bankOnly = false }: { title: string; note: string; bankOnly?: boolean }) {
  const { period } = useAdmin();
  const [filter, setFilter] = useState({ q: "", status: bankOnly ? "PAID" : "ALL", provider: bankOnly ? "bank_transfer" : "all" });
  const [draft, setDraft] = useState("");
  const [paging, setPaging] = useState({ scope: "", page: 1 });
  const [open, setOpen] = useState<string | null>(null);
  // A new date range or filter starts again at page 1.
  const scope = JSON.stringify([period, filter]);
  const page = paging.scope === scope ? paging.page : 1;
  const state = useReport<SaleList>({ view: "transactions", ...period, ...filter, page: String(page) });

  return (
    <Section title={title} note={note}>
      <form className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5" role="search" onSubmit={(e) => { e.preventDefault(); setFilter({ ...filter, q: draft.trim() }); }}>
        <input aria-label="Search transactions" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={100} placeholder="Transaction, order, package, name, e-mail" className={`${input} lg:col-span-2`} />
        {bankOnly ? null : (
          <>
            <select aria-label="Payment status" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })} className={input}>
              <option value="ALL">All statuses</option><option value="PAID">Paid</option><option value="REFUNDED">Refunded</option><option value="FAILED">Failed</option>
            </select>
            <select aria-label="Payment provider" value={filter.provider} onChange={(e) => setFilter({ ...filter, provider: e.target.value })} className={input}>
              <option value="all">All providers</option><option value="paddle">Paddle</option><option value="polar">Polar</option><option value="bank_transfer">Bank transfer</option><option value="paypal">PayPal</option>
            </select>
          </>
        )}
        <button type="submit" className={button}>Search</button>
      </form>
      <Report state={state}>
        {(data) => data.rows.length === 0 ? <Empty>No transactions match this period and filter.</Empty> : (
          <>
            <SaleTable rows={data.rows} onOpen={setOpen} />
            <Pager page={data.page} pageCount={data.pageCount} total={data.total} onPage={(next) => setPaging({ scope, page: next })} />
          </>
        )}
      </Report>
      {open ? <SaleDialog id={open} onClose={() => setOpen(null)} /> : null}
    </Section>
  );
}
