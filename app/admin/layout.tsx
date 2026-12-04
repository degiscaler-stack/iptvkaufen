import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  description: "Private administration area.",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="en" className="min-h-screen bg-[#050505] text-[#f5f5f5]">
      {children}
    </div>
  );
}
