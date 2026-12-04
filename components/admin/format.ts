export function money(cents: number | null | undefined, currency: string): string {
  if (cents == null) return "Unavailable";
  return new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(cents / 100);
}
export const dateTime = (iso: string | null) => (iso ? `${iso.slice(0, 16).replace("T", " ")} UTC` : "—");
export const dayLabel = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" });
export const providerName = (provider: string) =>
  ({ bank_transfer: "Bank transfer", paddle: "Paddle", polar: "Polar", paypal: "PayPal" })[provider] ?? provider;
export const pendingLabel = (status: string) => (status === "AWAITING_TRANSFER" ? "Awaiting transfer" : status === "PENDING_VERIFICATION" ? "Awaiting verification" : status);
