import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { CategoryDTO, ProjectDTO, TechnologyDTO } from "@/types/portfolio";

export default async function AdminProjectsPage() {
  const user = await requireStaff();

  const [projectRows, categoryRows, techRows] = prisma
    ? await Promise.all([
        prisma.project.findMany({
          orderBy: [{ order: "asc" }, { createdAt: "desc" }],
          include: {
            category: {
              select: {
                id: true,
                slug: true,
                nameAr: true,
                nameEn: true,
                order: true,
              },
            },
            technologies: {
              select: {
                id: true,
                name: true,
                icon: true,
                isHighlighted: true,
                techCategoryId: true,
              },
            },
          },
        }),
        prisma.category.findMany({ orderBy: { order: "asc" } }),
        prisma.technology.findMany({ orderBy: { name: "asc" } }),
      ])
    : [[], [], []];

  const projects: ProjectDTO[] = projectRows.map((p) => ({
    id: p.id,
    slug: p.slug,
    titleAr: p.titleAr,
    titleEn: p.titleEn,
    summaryAr: p.summaryAr,
    summaryEn: p.summaryEn,
    challengeAr: p.challengeAr,
    challengeEn: p.challengeEn,
    solutionAr: p.solutionAr,
    solutionEn: p.solutionEn,
    metricsAr: p.metricsAr,
    metricsEn: p.metricsEn,
    featuresAr: p.featuresAr,
    featuresEn: p.featuresEn,
    architectureAr: p.architectureAr,
    architectureEn: p.architectureEn,
    year: p.year,
    roleAr: p.roleAr,
    roleEn: p.roleEn,
    companyName: p.companyName,
    thumbnail: p.thumbnail,
    gallery: p.gallery,
    liveUrl: p.liveUrl,
    githubUrl: p.githubUrl,
    scope: p.scope,
    status: p.status,
    isFeatured: p.isFeatured,
    order: p.order,
    category: p.category,
    technologies: p.technologies,
  }));

  const categories: CategoryDTO[] = categoryRows.map((c) => ({
    id: c.id,
    slug: c.slug,
    nameAr: c.nameAr,
    nameEn: c.nameEn,
    order: c.order,
  }));

  const technologies: TechnologyDTO[] = techRows.map((t) => ({
    id: t.id,
    name: t.name,
    icon: t.icon,
    isHighlighted: t.isHighlighted,
    techCategoryId: t.techCategoryId,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Projects Management
        </h1>
        <p className="mt-1 text-sm text-nc-muted">
          Create, edit, and organize North Code client case studies and
          engineering portfolio entries.
        </p>
      </div>

      <ProjectsManager
        projects={projects}
        categories={categories}
        technologies={technologies}
        userRole={user.role}
      />
    </div>
  );
}
