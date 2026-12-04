import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { authConfig } from "@/lib/admin/auth";
import { hasAdminSession } from "@/lib/admin/http";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await hasAdminSession()) redirect("/admin");
  return <LoginForm configured={authConfig() !== null} />;
}
