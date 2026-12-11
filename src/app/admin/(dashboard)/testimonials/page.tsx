import { redirect } from "next/navigation";
import { TestimonialsManager } from "@/components/admin/TestimonialsManager";
import { ADMIN_DICT } from "@/lib/admin-i18n";
import { getAdminLocale } from "@/lib/admin-locale";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { TestimonialDTO } from "@/types/portfolio";

export default async function AdminTestimonialsPage() {
  const [user, locale] = await Promise.all([
    getSessionUser(),
    getAdminLocale(),
  ]);
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }
  const t = ADMIN_DICT[locale].testimonials;

  const [testimonialRows, projectRows] = prisma
    ? await Promise.all([
        prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.project.findMany({
          orderBy: { order: "asc" },
          select: { id: true, titleEn: true },
        }),
      ])
    : [[], []];

  const testimonials: TestimonialDTO[] = testimonialRows.map((item) => ({
    id: item.id,
    clientName: item.clientName,
    roleAr: item.roleAr,
    roleEn: item.roleEn,
    contentAr: item.contentAr,
    contentEn: item.contentEn,
    avatar: item.avatar,
    isVisible: item.isVisible,
    projectId: item.projectId,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-nc-muted">{t.subtitle}</p>
      </div>

      <TestimonialsManager
        testimonials={testimonials}
        projects={projectRows}
        locale={locale}
      />
    </div>
  );
}
