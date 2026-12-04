import { redirect } from "next/navigation";
import Shell from "@/components/admin/Shell";
import { hasAdminSession } from "@/lib/admin/http";

export const dynamic = "force-dynamic";

/** The pages are empty shells: every record is fetched through /admin/api/report, which checks the session again. */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!(await hasAdminSession())) redirect("/admin/login");
  return <Shell>{children}</Shell>;
}
