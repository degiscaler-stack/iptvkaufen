import { cookies } from "next/headers";
import { authConfig, checkCredentials, createSession, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/admin/auth";
import { adminJson, isSameOriginPost, readAdminBody } from "@/lib/admin/http";
import { loginBlocked, recordLoginFailure } from "@/lib/admin/login-limit";
import { getTrustedClientKey } from "@/lib/contact-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOriginPost(request)) return adminJson({ error: "forbidden" }, 403);
  const config = authConfig();
  if (!config) return adminJson({ error: "not_configured" }, 503);
  const client = getTrustedClientKey(request);
  const retry = loginBlocked(client);
  if (retry) return adminJson({ error: "too_many_attempts" }, 429, { "Retry-After": String(retry) });

  const body = await readAdminBody(request);
  const email = typeof body?.email === "string" ? body.email.slice(0, 200) : "";
  const password = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
  if (!email || !password || !(await checkCredentials(config, email, password))) {
    recordLoginFailure(client);
    return adminJson({ error: "invalid_credentials" }, 401);
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, createSession(config), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin", maxAge: SESSION_SECONDS });
  return adminJson({ ok: true });
}
