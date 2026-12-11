import { redirect } from "next/navigation";
import { TaxonomyManager } from "@/components/admin/TaxonomyManager";
import { ADMIN_DICT } from "@/lib/admin-i18n";
import { getAdminLocale } from "@/lib/admin-locale";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { CategoryDTO, TechCategoryDTO } from "@/types/portfolio";

export default async function AdminTaxonomyPage() {
  const [user, locale] = await Promise.all([
    getSessionUser(),
    getAdminLocale(),
  ]);
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }
  const t = ADMIN_DICT[locale].taxonomy;

  const [categoryRows, techLayerRows] = prisma
    ? await Promise.all([
        prisma.category.findMany({ orderBy: { order: "asc" } }),
        prisma.techCategory.findMany({
          orderBy: { order: "asc" },
          include: { technologies: { orderBy: { name: "asc" } } },
        }),
      ])
    : [[], []];

  const categories: CategoryDTO[] = categoryRows.map((c) => ({
    id: c.id,
    slug: c.slug,
    nameAr: c.nameAr,
    nameEn: c.nameEn,
    order: c.order,
  }));

  const techCategories: TechCategoryDTO[] = techLayerRows.map((layer) => ({
    id: layer.id,
    nameAr: layer.nameAr,
    nameEn: layer.nameEn,
    order: layer.order,
    technologies: layer.technologies.map((tech) => ({
      id: tech.id,
      name: tech.name,
      icon: tech.icon,
      isHighlighted: tech.isHighlighted,
      techCategoryId: tech.techCategoryId,
    })),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-nc-muted">{t.subtitle}</p>
      </div>

      <TaxonomyManager
        categories={categories}
        techCategories={techCategories}
        locale={locale}
      />
    </div>
  );
}
