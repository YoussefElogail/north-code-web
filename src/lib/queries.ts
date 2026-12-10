import { unstable_cache } from "next/cache";
import { ProjectScope, ProjectStatus } from "@prisma/client";
import { siteConfig } from "@/config/site";
import {
  SEED_CATEGORIES,
  SEED_PROJECTS,
  SEED_TECH_CATEGORIES,
  SEED_TESTIMONIALS,
} from "@/data/fallback";
import { prisma } from "@/lib/prisma";
import type {
  CategoryDTO,
  ProjectDTO,
  TechCategoryDTO,
  TestimonialDTO,
} from "@/types/portfolio";

export const CACHE_TAGS = {
  projects: "projects",
  categories: "categories",
  technologies: "technologies",
  testimonials: "testimonials",
  settings: "settings",
} as const;

type PrismaProjectWithRelations = {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  challengeAr: string | null;
  challengeEn: string | null;
  solutionAr: string | null;
  solutionEn: string | null;
  metricsAr: string | null;
  metricsEn: string | null;
  featuresAr: string[];
  featuresEn: string[];
  architectureAr: string | null;
  architectureEn: string | null;
  year: string | null;
  roleAr: string | null;
  roleEn: string | null;
  companyName: string | null;
  thumbnail: string;
  gallery: string[];
  liveUrl: string | null;
  githubUrl: string | null;
  scope: "AGENCY" | "ENGINEERING";
  status: "DRAFT" | "PUBLISHED";
  isFeatured: boolean;
  order: number;
  category: {
    id: string;
    slug: string;
    nameAr: string;
    nameEn: string;
    order: number;
  };
  technologies: Array<{
    id: string;
    name: string;
    icon: string | null;
    isHighlighted: boolean;
    techCategoryId: string;
  }>;
};

function mapProject(record: PrismaProjectWithRelations): ProjectDTO {
  return {
    id: record.id,
    slug: record.slug,
    titleAr: record.titleAr,
    titleEn: record.titleEn,
    summaryAr: record.summaryAr,
    summaryEn: record.summaryEn,
    challengeAr: record.challengeAr,
    challengeEn: record.challengeEn,
    solutionAr: record.solutionAr,
    solutionEn: record.solutionEn,
    metricsAr: record.metricsAr,
    metricsEn: record.metricsEn,
    featuresAr: record.featuresAr,
    featuresEn: record.featuresEn,
    architectureAr: record.architectureAr,
    architectureEn: record.architectureEn,
    year: record.year,
    roleAr: record.roleAr,
    roleEn: record.roleEn,
    companyName: record.companyName,
    thumbnail: record.thumbnail,
    gallery: record.gallery,
    liveUrl: record.liveUrl,
    githubUrl: record.githubUrl,
    scope: record.scope,
    status: record.status,
    isFeatured: record.isFeatured,
    order: record.order,
    category: record.category,
    technologies: record.technologies,
  };
}

const projectInclude = {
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
} as const;

const fetchAllPublishedProjectsCached = unstable_cache(
  async (): Promise<ProjectDTO[]> => {
    if (!prisma) {
      return SEED_PROJECTS.filter((p) => p.status === "PUBLISHED");
    }
    try {
      const rows = await prisma.project.findMany({
        where: { status: ProjectStatus.PUBLISHED },
        include: projectInclude,
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      });
      return rows.map(mapProject);
    } catch (error) {
      console.warn("Falling back to seed projects:", error);
      return SEED_PROJECTS.filter((p) => p.status === "PUBLISHED");
    }
  },
  ["published-projects-all"],
  { tags: [CACHE_TAGS.projects], revalidate: 3600 }
);

/**
 * Public North Code agency projects ONLY (excludes company/employer projects).
 */
export async function getAgencyProjects(
  categorySlug?: string
): Promise<ProjectDTO[]> {
  const all = await fetchAllPublishedProjectsCached();
  const agencyOnly = all.filter((p) => p.scope === "AGENCY");
  if (!categorySlug || categorySlug === "all") {
    return agencyOnly;
  }
  return agencyOnly.filter((p) => p.category.slug === categorySlug);
}

/**
 * Featured North Code agency projects shown on Home.
 */
export async function getFeaturedAgencyProjects(): Promise<ProjectDTO[]> {
  const agency = await getAgencyProjects();
  const featured = agency.filter((p) => p.isFeatured);
  return featured.length > 0 ? featured : agency;
}

/**
 * All published projects (AGENCY + ENGINEERING) for unlisted /engineering route.
 */
export async function getAllEngineeringProjects(
  categorySlug?: string
): Promise<ProjectDTO[]> {
  const all = await fetchAllPublishedProjectsCached();
  if (!categorySlug || categorySlug === "all") {
    return all;
  }
  return all.filter((p) => p.category.slug === categorySlug);
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectDTO | null> {
  if (!prisma) {
    return (
      SEED_PROJECTS.find((p) => p.slug === slug && p.status === "PUBLISHED") ??
      null
    );
  }
  try {
    const row = await prisma.project.findFirst({
      where: { slug, status: ProjectStatus.PUBLISHED },
      include: projectInclude,
    });
    return row ? mapProject(row) : null;
  } catch (error) {
    console.warn("Falling back to seed project lookup:", error);
    return (
      SEED_PROJECTS.find((p) => p.slug === slug && p.status === "PUBLISHED") ??
      null
    );
  }
}

export async function getCategories(
  scope: "AGENCY" | "ALL" = "AGENCY"
): Promise<CategoryDTO[]> {
  const projects =
    scope === "AGENCY"
      ? await getAgencyProjects()
      : await getAllEngineeringProjects();

  const countBySlug = new Map<string, number>();
  for (const project of projects) {
    countBySlug.set(
      project.category.slug,
      (countBySlug.get(project.category.slug) ?? 0) + 1
    );
  }

  const fetchCats = unstable_cache(
    async (): Promise<CategoryDTO[]> => {
      if (!prisma) return SEED_CATEGORIES;
      try {
        return await prisma.category.findMany({
          orderBy: { order: "asc" },
          select: {
            id: true,
            slug: true,
            nameAr: true,
            nameEn: true,
            order: true,
          },
        });
      } catch (error) {
        console.warn("Falling back to seed categories:", error);
        return SEED_CATEGORIES;
      }
    },
    ["portfolio-categories"],
    { tags: [CACHE_TAGS.categories], revalidate: 3600 }
  );

  const cats = await fetchCats();
  return cats.map((cat) => ({
    ...cat,
    projectCount: countBySlug.get(cat.slug) ?? 0,
  }));
}

export const getTechCategories = unstable_cache(
  async (): Promise<TechCategoryDTO[]> => {
    if (!prisma) return SEED_TECH_CATEGORIES;
    try {
      return await prisma.techCategory.findMany({
        orderBy: { order: "asc" },
        select: {
          id: true,
          nameAr: true,
          nameEn: true,
          order: true,
          technologies: {
            orderBy: { name: "asc" },
            select: {
              id: true,
              name: true,
              icon: true,
              isHighlighted: true,
              techCategoryId: true,
            },
          },
        },
      });
    } catch (error) {
      console.warn("Falling back to seed tech categories:", error);
      return SEED_TECH_CATEGORIES;
    }
  },
  ["portfolio-tech-categories"],
  { tags: [CACHE_TAGS.technologies], revalidate: 3600 }
);

export const getVisibleTestimonials = unstable_cache(
  async (): Promise<TestimonialDTO[]> => {
    if (!prisma) return SEED_TESTIMONIALS;
    try {
      return await prisma.testimonial.findMany({
        where: { isVisible: true },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          clientName: true,
          roleAr: true,
          roleEn: true,
          contentAr: true,
          contentEn: true,
          avatar: true,
          isVisible: true,
          projectId: true,
        },
      });
    } catch (error) {
      console.warn("Falling back to seed testimonials:", error);
      return SEED_TESTIMONIALS;
    }
  },
  ["portfolio-testimonials"],
  { tags: [CACHE_TAGS.testimonials], revalidate: 3600 }
);

export function getAgencyPublishedProjectSlugsForSitemap(): Promise<string[]> {
  return getAgencyProjects().then((projects) =>
    projects
      .filter((p) => p.scope === ProjectScope.AGENCY)
      .map((p) => p.slug)
  );
}

export interface ActiveCvSetting {
  url: string;
  filename: string;
  updatedAt: string | null;
}

/**
 * Resolves the latest CV PDF uploaded via `/admin/cv` from `SiteSetting`.
 * Falls back cleanly to `siteConfig.personal.cvPath` when DB is unconfigured.
 */
export const getActiveCvSetting = unstable_cache(
  async (): Promise<ActiveCvSetting> => {
    const fallback: ActiveCvSetting = {
      url: siteConfig.personal.cvPath,
      filename: "youssef-elogail-cv.pdf",
      updatedAt: null,
    };
    if (!prisma) return fallback;
    try {
      const rows = await prisma.siteSetting.findMany({
        where: { key: { in: ["cv_url", "cv_filename"] } },
      });
      const urlRow = rows.find((r) => r.key === "cv_url");
      const filenameRow = rows.find((r) => r.key === "cv_filename");
      if (!urlRow?.value) return fallback;
      return {
        url: urlRow.value,
        filename: filenameRow?.value || "youssef-elogail-cv.pdf",
        updatedAt: urlRow.updatedAt.toISOString(),
      };
    } catch (error) {
      console.warn("Falling back to default CV path:", error);
      return fallback;
    }
  },
  ["active-cv-setting"],
  { tags: [CACHE_TAGS.settings], revalidate: 3600 }
);
