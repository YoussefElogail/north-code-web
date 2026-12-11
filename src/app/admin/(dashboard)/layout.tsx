import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getAdminLocale } from "@/lib/admin-locale";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, locale] = await Promise.all([
    getSessionUser(),
    getAdminLocale(),
  ]);
  if (!user) {
    redirect("/admin/login");
  }

  const [projectsCount, newInquiriesCount] = prisma
    ? await Promise.all([
        prisma.project.count(),
        prisma.inquiry.count({ where: { status: "NEW" } }),
      ])
    : [0, 0];

  return (
    <div className="flex min-h-screen flex-col bg-nc-midnight lg:flex-row">
      <AdminSidebar
        user={user}
        locale={locale}
        projectsCount={projectsCount}
        newInquiriesCount={newInquiriesCount}
      />
      <main className="flex-1 bg-nc-grid px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
