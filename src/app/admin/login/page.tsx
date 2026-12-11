import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminLocale } from "@/lib/admin-locale";
import { getSessionUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const [user, locale] = await Promise.all([
    getSessionUser(),
    getAdminLocale(),
  ]);
  if (user) {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-nc-midnight bg-nc-grid px-4 py-12">
      <AdminLoginForm dbConfigured={isDatabaseConfigured()} locale={locale} />
    </main>
  );
}
