import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/admin/auth";
import { adminJson, isSameOriginPost } from "@/lib/admin/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOriginPost(request)) return adminJson({ error: "forbidden" }, 403);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/admin", maxAge: 0 });
  return adminJson({ ok: true });
}
