/** Failed sign-in limiter (per server process): per client, plus a global ceiling against distributed guessing. */
const WINDOW_MS = 15 * 60 * 1000;
const PER_CLIENT = 8;
const GLOBAL = 60;
const failures = new Map<string, { count: number; resetAt: number }>();

const read = (key: string, now: number) => {
  const entry = failures.get(key);
  return entry && entry.resetAt > now ? entry : null;
};

export function loginBlocked(client: string, now = Date.now()): number {
  const own = read(`c:${client}`, now);
  const all = read("all", now);
  const blocked = own && own.count >= PER_CLIENT ? own : all && all.count >= GLOBAL ? all : null;
  return blocked ? Math.ceil((blocked.resetAt - now) / 1000) : 0;
}

export function recordLoginFailure(client: string, now = Date.now()): void {
  if (failures.size > 5000) failures.clear();
  for (const key of [`c:${client}`, "all"]) {
    const entry = read(key, now) ?? { count: 0, resetAt: now + WINDOW_MS };
    entry.count += 1;
    failures.set(key, entry);
  }
}
