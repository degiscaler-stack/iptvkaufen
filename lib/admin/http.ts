import { cookies } from "next/headers";
import { authConfig, SESSION_COOKIE, verifySession } from "./auth";

export async function hasAdminSession(): Promise<boolean> {
  const jar = await cookies();
  return verifySession(authConfig(), jar.get(SESSION_COOKIE)?.value);
}

export function adminJson(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow", ...headers } });
}

/** CSRF guard: a JSON POST coming from this site's own pages. Browsers always send Origin on POST and scripts cannot forge it. */
export function isSameOriginPost(request: Request): boolean {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!origin || (fetchSite && fetchSite !== "same-origin")) return false;
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return false;
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(",")[0]?.trim();
  return origin === "https://iptvkaufenx.de" || (Boolean(host) && (origin === `https://${host}` || origin === `http://${host}`));
}

export const MAX_ADMIN_BODY_BYTES = 4096;

export async function readAdminBody(request: Request): Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_ADMIN_BODY_BYTES) return null;
  try {
    const raw = await request.text();
    if (raw.length > MAX_ADMIN_BODY_BYTES) return null;
    const body: unknown = JSON.parse(raw);
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
