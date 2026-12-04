import { createHmac } from "node:crypto";

/**
 * The only data source of the admin area: DegiScaler's read-only Germany reporting API (server to server).
 * This site stores no orders and no financial records, and it never contacts a payment provider.
 */
const DEFAULT_URL = "https://degiscaler.com/api/reporting/germany";
const FIELDS = ["view", "period", "start", "end", "status", "provider", "q", "page", "id"] as const;

export async function fetchGermanyReport(input: Record<string, unknown>): Promise<{ status: number; body: unknown }> {
  const secret = process.env.GERMANY_REPORTING_SECRET?.trim() ?? "";
  if (secret.length < 32) return { status: 503, body: { error: "not_configured" } };

  const payload: Record<string, string> = {};
  for (const field of FIELDS) {
    const value = input[field];
    if (typeof value === "string" && value.length <= 100) payload[field] = value;
  }
  const body = JSON.stringify(payload);
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac("sha256", secret).update(`germany-reporting.v1\n${timestamp}\n${body}`).digest("hex");

  try {
    const response = await fetch(process.env.DEGISCALER_REPORTING_URL?.trim() || DEFAULT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-reporting-timestamp": timestamp, "x-reporting-signature": signature },
      body,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    const data: unknown = await response.json().catch(() => null);
    if (response.ok && data) return { status: 200, body: data };
    if (response.status === 400 || response.status === 404) return { status: response.status, body: data ?? { error: "bad_request" } };
    // Never forward upstream 401: the administrator's own session is fine, the server-to-server link is not.
    const error = response.status === 401 ? "link_rejected" : response.status === 429 ? "rate_limited" : "unavailable";
    return { status: 502, body: { error } };
  } catch {
    return { status: 502, body: { error: "unavailable" } };
  }
}
