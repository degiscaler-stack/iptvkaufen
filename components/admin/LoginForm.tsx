"use client";

import { useState } from "react";
import { input, Notice, panel, primary } from "./ui";

export default function LoginForm({ configured }: { configured: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/admin/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
      if (response.ok) return window.location.assign("/admin");
      setError(response.status === 429 ? "Too many failed attempts. Try again in 15 minutes." : response.status === 401 ? "Wrong e-mail or password." : "Sign-in is not available right now.");
    } catch {
      setError("Sign-in is not available right now.");
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} method="post" className={`${panel} w-full max-w-sm space-y-4 p-6`}>
        <div>
          <h1 className="text-lg font-bold text-white">IPTV Kaufen <span className="text-[#a6ff00]">Admin</span></h1>
          <p className="mt-1 text-sm text-neutral-400">Restricted area.</p>
        </div>
        {configured ? null : <Notice>Administrator access is not set up on this server yet.</Notice>}
        <label className="block text-xs text-neutral-400">E-mail<input name="email" type="email" required autoComplete="username" className={input} /></label>
        <label className="block text-xs text-neutral-400">Password<input name="password" type="password" required autoComplete="current-password" className={input} /></label>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <button type="submit" disabled={busy || !configured} className={`${primary} w-full`}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
