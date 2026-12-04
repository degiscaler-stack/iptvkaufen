import { createHash, createHmac, scrypt, timingSafeEqual } from "node:crypto";

/**
 * Single-administrator authentication for /admin. Server only.
 * Credentials live in server environment variables; nothing is hardcoded and the area is closed until all three exist.
 */
export const SESSION_COOKIE = "ik_admin_session";
export const SESSION_SECONDS = 8 * 60 * 60;
const KEY_LENGTH = 32;

type AuthConfig = { email: string; passwordHash: string; sessionSecret: string };

export function authConfig(env: Record<string, string | undefined> = process.env): AuthConfig | null {
  const email = env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const passwordHash = env.ADMIN_PASSWORD_HASH?.trim() ?? "";
  const sessionSecret = env.ADMIN_SESSION_SECRET?.trim() ?? "";
  if (!email || !/^scrypt:[A-Za-z0-9_-]{16,}:[A-Za-z0-9_-]{40,}$/.test(passwordHash) || sessionSecret.length < 32) return null;
  return { email, passwordHash, sessionSecret };
}

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => scrypt(password, salt, KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key))));

const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);
const digest = (value: string) => createHash("sha256").update(value).digest();

export async function checkCredentials(config: AuthConfig, email: string, password: string): Promise<boolean> {
  const [, salt, hash] = config.passwordHash.split(":");
  // The password is always derived, so a wrong e-mail costs the same time as a wrong password.
  const passwordOk = same(await derive(password, Buffer.from(salt, "base64url")), Buffer.from(hash, "base64url"));
  const emailOk = same(digest(email.trim().toLowerCase()), digest(config.email));
  return passwordOk && emailOk;
}

/** Changing the password or the admin e-mail invalidates every existing session. */
const credentialVersion = (config: AuthConfig) => digest(`${config.email}\n${config.passwordHash}`).toString("base64url").slice(0, 16);
const mac = (config: AuthConfig, payload: string) => createHmac("sha256", config.sessionSecret).update(`admin-session.v1\n${payload}`).digest("base64url");

export function createSession(config: AuthConfig, now = Date.now()): string {
  const payload = `${Math.floor(now / 1000) + SESSION_SECONDS}.${credentialVersion(config)}`;
  return `${payload}.${mac(config, payload)}`;
}

export function verifySession(config: AuthConfig | null, token: string | undefined, now = Date.now()): boolean {
  if (!config || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expires, version, signature] = parts;
  if (!same(Buffer.from(signature), Buffer.from(mac(config, `${expires}.${version}`)))) return false;
  return version === credentialVersion(config) && /^\d+$/.test(expires) && Number(expires) * 1000 > now;
}
