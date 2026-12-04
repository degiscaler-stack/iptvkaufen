/** Shapes returned by DegiScaler's Germany reporting API. Amounts are whole minor units. */
export type Kpi = { currency: string; paidOrders: number; refundedOrders: number; grossCents: number; refundCents: number; netCents: number; averageOrderCents: number | null; missingAmounts: number };
export type Overview = {
  kpis: Kpi[];
  providers: Array<{ provider: string; currency: string; paidOrders: number; refundedOrders: number; grossCents: number; refundCents: number; netCents: number }>;
  methods: Array<{ provider: string; method: string | null; currency: string; paidOrders: number; netCents: number }>;
  daily: Array<{ day: string; currency: string; paidOrders: number; netCents: number; refundCents: number }>;
  bucketDays: string[];
  packages: Array<{ productName: string; currency: string; orders: number; netCents: number }>;
  recent: Array<{ id: string; provider: string; productName: string; amountCents: number | null; currency: string; paidAt: string }>;
  pending: Array<{ currency: string; status: string; count: number; amountCents: number }>;
  heldForReview: number;
  definitions: string[];
};
export type Sale = {
  id: string; transactionId: string; orderId: string | null; provider: string; productName: string; quantity: number; amountCents: number | null; currency: string;
  customerName: string | null; email: string | null; phone: string | null; country: string | null; paymentMethod: string | null;
  status: string; counted: boolean; paidAt: string | null; market: string; attribution: string;
};
export type SaleList = { rows: Sale[]; total: number; page: number; pageCount: number };
export type CustomerRow = { id: string; email: string; name: string | null; phone: string | null; currency: string; paidOrders: number; refundedOrders: number; paidCents: number; latestPaidAt: string | null };
export type CustomerList = { rows: CustomerRow[]; total: number; page: number; pageCount: number; salesWithoutEmail: number };
export type CustomerDetail = { customer: { email: string; name: string | null; phone: string | null; sales: Sale[] } };
export type PendingBank = {
  pending: Array<{ id: string; reference: string; status: string; productName: string; amountCents: number; currency: string; customerName: string | null; email: string | null; phone: string | null; createdAt: string | null; submittedAt: string | null }>;
};
