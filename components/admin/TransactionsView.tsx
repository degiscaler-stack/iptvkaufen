"use client";

import TransactionList from "./TransactionList";
import { Heading } from "./ui";

export default function TransactionsView() {
  return (
    <>
      <Heading title="Transactions" note="Germany sales in the selected period." />
      <TransactionList title="Sales ledger" note="Failed rows are listed for visibility and marked “not counted”." />
    </>
  );
}
