import { redirect } from "next/navigation";
import { TaxonomyManager } from "@/components/admin/TaxonomyManager";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { CategoryDTO, TechCategoryDTO } from "@/types/portfolio";

export default async function AdminTaxonomyPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }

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
    technologies: layer.technologies.map((t) => ({
      id: t.id,
      name: t.name,
      icon: t.icon,
      isHighlighted: t.isHighlighted,
      techCategoryId: t.techCategoryId,
    })),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Categories &amp; Tech Stack
        </h1>
        <p className="mt-1 text-sm text-nc-muted">
          Manage project filter categories and architectural stack layers for{" "}
          <code>/engineering</code>.
        </p>
      </div>

      <TaxonomyManager
        categories={categories}
        techCategories={techCategories}
      />
    </div>
  );
}
