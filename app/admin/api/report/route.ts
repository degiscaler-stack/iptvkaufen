import { adminJson, hasAdminSession, isSameOriginPost, readAdminBody } from "@/lib/admin/http";
import { fetchGermanyReport } from "@/lib/admin/reporting";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST only, so customer search terms never appear in URLs or access logs. */
export async function POST(request: Request) {
  if (!(await hasAdminSession())) return adminJson({ error: "unauthorized" }, 401);
  if (!isSameOriginPost(request)) return adminJson({ error: "forbidden" }, 403);
  const body = await readAdminBody(request);
  if (!body) return adminJson({ error: "bad_request" }, 400);
  const result = await fetchGermanyReport(body);
  return adminJson(result.body, result.status);
}
