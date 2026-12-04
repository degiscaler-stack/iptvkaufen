"use client";

import { usePathname } from "next/navigation";

/** Storefront chrome (header, footer, analytics, chat, WhatsApp) is never rendered inside the private /admin area. */
export default function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname?.startsWith("/admin/")) return null;
  return children;
}
