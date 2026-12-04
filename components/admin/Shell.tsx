"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { button, input, Loading, Notice, panel, primary } from "./ui";

export type Period = { period: string; start?: string; end?: string };
type Context = { period: Period; refreshKey: number; setSyncedAt: (iso: string) => void };

const AdminContext = createContext<Context | null>(null);

const NAV = [
  ["/admin", "Dashboard"], ["/admin/analytics", "Revenue & Analytics"], ["/admin/transactions", "Transactions"],
  ["/admin/customers", "Customers"], ["/admin/bank-transfers", "Bank Transfers"], ["/admin/providers", "Payment Providers"],
] as const;
const PERIODS = [["today", "Today"], ["yesterday", "Yesterday"], ["7d", "Last 7 days"], ["30d", "Last 30 days"], ["month", "This month"], ["custom", "Custom"]] as const;
/** Views that show all-time figures, so the date range does not apply. */
const NO_PERIOD = new Set(["/admin/customers"]);

const ERRORS: Record<string, string> = {
  not_configured: "The reporting connection is not configured yet (server environment variables are missing).",
  link_rejected: "DegiScaler rejected the reporting credential. Check that both servers hold the same secret and have correct clocks.",
  rate_limited: "Too many requests. Wait a minute, then refresh.",
  invalid_period: "Check the date range: the start must not be after the end, and the range is at most one year.",
  not_found: "That record was not found among Germany sales.",
};
const UNREACHABLE = "DegiScaler could not be reached, so no figures are shown. Try Refresh in a moment.";

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [period, setPeriod] = useState<Period>({ period: "30d" });
  const [custom, setCustom] = useState({ start: "", end: "" });
  const [showCustom, setShowCustom] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);

  const value = useMemo(() => ({ period, refreshKey, setSyncedAt }), [period, refreshKey]);

  async function logout() {
    await fetch("/admin/api/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => null);
    window.location.assign("/admin/login");
  }

  return (
    <AdminContext.Provider value={value}>
      <div className="lg:flex">
        <aside className="border-b border-white/10 bg-[#0a0a0a] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-3 px-4 py-4">
            <p className="text-sm font-bold text-white">IPTV Kaufen <span className="text-[#a6ff00]">Admin</span></p>
            <button type="button" onClick={logout} className={`${button} lg:hidden`}>Log out</button>
          </div>
          <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-2 pb-2 lg:flex-col lg:overflow-visible">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} prefetch={false} aria-current={pathname === href ? "page" : undefined}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${pathname === href ? "bg-[#a6ff00]/10 font-semibold text-[#a6ff00]" : "text-neutral-400 hover:bg-white/5 hover:text-white"}`}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto hidden p-4 lg:block">
            <p className="mb-3 text-xs leading-5 text-neutral-500">Germany market only · read-only. Source of truth: DegiScaler.</p>
            <button type="button" onClick={logout} className={`${button} w-full`}>Log out</button>
          </div>
        </aside>

        <div className="min-w-0 flex-1 space-y-5 p-4 sm:p-6">
          <div className={`${panel} flex flex-wrap items-center gap-2 p-3`}>
            {NO_PERIOD.has(pathname) ? <span className="text-xs text-neutral-400">All-time figures</span> : (
              <div className="flex flex-wrap gap-1" role="group" aria-label="Date range">
                {PERIODS.map(([id, label]) => {
                  const selected = showCustom ? id === "custom" : period.period === id;
                  return (
                    <button key={id} type="button" aria-pressed={selected}
                      onClick={() => { setShowCustom(id === "custom"); if (id !== "custom") setPeriod({ period: id }); }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium ${selected ? "bg-white/10 text-white" : "text-neutral-400 hover:text-white"}`}>
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="ml-auto flex items-center gap-3">
              <span className="text-xs text-neutral-500" aria-live="polite">{syncedAt ? `Last synced ${new Date(syncedAt).toLocaleTimeString("en-GB")}` : "Not synced"}</span>
              <button type="button" className={primary} onClick={() => setRefreshKey((k) => k + 1)}>Refresh</button>
            </div>
            {showCustom && !NO_PERIOD.has(pathname) ? (
              <form className="flex w-full flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); setPeriod({ period: "custom", ...custom }); }}>
                <label className="text-xs text-neutral-400">From<input type="date" required value={custom.start} onChange={(e) => setCustom({ ...custom, start: e.target.value })} className={input} /></label>
                <label className="text-xs text-neutral-400">To<input type="date" required value={custom.end} onChange={(e) => setCustom({ ...custom, end: e.target.value })} className={input} /></label>
                <button type="submit" className={button}>Apply</button>
              </form>
            ) : null}
          </div>
          <main className="space-y-5">{children}</main>
          <p className="text-xs text-neutral-600">Dates are grouped in the company reporting timezone (Africa/Casablanca). Timestamps are shown in UTC.</p>
        </div>
      </div>
    </AdminContext.Provider>
  );
}

export function useAdmin(): Context {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin outside Shell");
  return context;
}

type State<T> = { data: T | null; error: string | null };

/**
 * Fetches one report. A new request or refresh never reuses the previous numbers,
 * so a failed call cannot leave old totals on screen looking current.
 */
export function useReport<T>(request: Record<string, string>): State<T> {
  const { refreshKey, setSyncedAt } = useAdmin();
  const body = JSON.stringify(request);
  const key = `${refreshKey}|${body}`;
  const [state, setState] = useState<State<T> & { key: string }>({ key: "", data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch("/admin/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body, cache: "no-store", signal: controller.signal });
        if (response.status === 401) return window.location.assign("/admin/login");
        const data = await response.json().catch(() => null);
        if (!response.ok || !data) return setState({ key, data: null, error: ERRORS[data?.error] ?? UNREACHABLE });
        setState({ key, data: data as T, error: null });
        setSyncedAt(data.generatedAt);
      } catch {
        if (!controller.signal.aborted) setState({ key, data: null, error: UNREACHABLE });
      }
    })();
    return () => controller.abort();
  }, [key, body, setSyncedAt]);

  return state.key === key ? { data: state.data, error: state.error } : { data: null, error: null };
}

export function Report<T>({ state, children }: { state: State<T>; children: (data: T) => React.ReactNode }) {
  if (state.error) return <Notice tone="error">{state.error}</Notice>;
  if (!state.data) return <Loading />;
  return <>{children(state.data)}</>;
}
