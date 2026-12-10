"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { ProjectScope, ProjectStatus } from "@prisma/client";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/queries";
import {
  projectUpsertSchema,
  type ProjectUpsertInput,
} from "@/lib/validations/admin";

export type ActionResult<T = undefined> = T extends undefined
  ? { ok: true } | { ok: false; error: string }
  : { ok: true; data: T } | { ok: false; error: string };

function revalidateProjectRoutes(slug?: string) {
  revalidateTag(CACHE_TAGS.projects, "max");
  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/ar/projects");
  revalidatePath("/en/projects");
  revalidatePath("/ar/engineering");
  revalidatePath("/en/engineering");
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  if (slug) {
    revalidatePath(`/ar/projects/${slug}`);
    revalidatePath(`/en/projects/${slug}`);
  }
}

/**
 * Creates a new project.
 * RBAC: ADMIN can create DRAFT or PUBLISHED; ASSISTANT is strictly forced to DRAFT + non-featured.
 */
export async function createProjectAction(
  rawInput: ProjectUpsertInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireStaff();
    if (!prisma) {
      return { ok: false, error: "Database is not configured." };
    }

    const parsed = projectUpsertSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid project data.",
      };
    }

    const data = parsed.data;
    const isAdmin = user.role === "ADMIN";

    // Server-side RBAC enforcement for ASSISTANT
    const enforcedStatus: ProjectStatus = isAdmin
      ? (data.status as ProjectStatus)
      : ProjectStatus.DRAFT;
    const enforcedFeatured = isAdmin ? data.isFeatured : false;

    const existingSlug = await prisma.project.findUnique({
      where: { slug: data.slug },
      select: { id: true },
    });
    if (existingSlug) {
      return { ok: false, error: `Slug "${data.slug}" already exists.` };
    }

    const created = await prisma.project.create({
      data: {
        slug: data.slug,
        titleAr: data.titleAr,
        titleEn: data.titleEn,
        summaryAr: data.summaryAr,
        summaryEn: data.summaryEn,
        challengeAr: data.challengeAr || null,
        challengeEn: data.challengeEn || null,
        solutionAr: data.solutionAr || null,
        solutionEn: data.solutionEn || null,
        metricsAr: data.metricsAr || null,
        metricsEn: data.metricsEn || null,
        featuresAr: data.featuresAr,
        featuresEn: data.featuresEn,
        architectureAr: data.architectureAr || null,
        architectureEn: data.architectureEn || null,
        year: data.year || null,
        roleAr: data.roleAr || null,
        roleEn: data.roleEn || null,
        companyName: data.companyName || null,
        thumbnail: data.thumbnail,
        gallery: data.gallery,
        liveUrl: data.liveUrl || null,
        githubUrl: data.githubUrl || null,
        scope: data.scope as ProjectScope,
        status: enforcedStatus,
        isFeatured: enforcedFeatured,
        order: data.order,
        categoryId: data.categoryId,
        authorId: user.userId,
        technologies: {
          connect: data.technologyIds.map((id) => ({ id })),
        },
      },
      select: { id: true, slug: true },
    });

    revalidateProjectRoutes(created.slug);
    return { ok: true, data: { id: created.id } };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to create project.",
    };
  }
}

/**
 * Updates an existing project.
 * RBAC: ASSISTANT can only edit DRAFT projects and cannot publish or feature them.
 */
export async function updateProjectAction(
  projectId: string,
  rawInput: ProjectUpsertInput
): Promise<ActionResult> {
  try {
    const user = await requireStaff();
    if (!prisma) {
      return { ok: false, error: "Database is not configured." };
    }

    const existing = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, slug: true, status: true },
    });
    if (!existing) {
      return { ok: false, error: "Project not found." };
    }

    const isAdmin = user.role === "ADMIN";
    if (!isAdmin && existing.status === ProjectStatus.PUBLISHED) {
      return {
        ok: false,
        error: "Assistants cannot modify already published projects.",
      };
    }

    const parsed = projectUpsertSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid project data.",
      };
    }

    const data = parsed.data;
    const enforcedStatus: ProjectStatus = isAdmin
      ? (data.status as ProjectStatus)
      : ProjectStatus.DRAFT;
    const enforcedFeatured = isAdmin ? data.isFeatured : false;

    await prisma.project.update({
      where: { id: projectId },
      data: {
        slug: data.slug,
        titleAr: data.titleAr,
        titleEn: data.titleEn,
        summaryAr: data.summaryAr,
        summaryEn: data.summaryEn,
        challengeAr: data.challengeAr || null,
        challengeEn: data.challengeEn || null,
        solutionAr: data.solutionAr || null,
        solutionEn: data.solutionEn || null,
        metricsAr: data.metricsAr || null,
        metricsEn: data.metricsEn || null,
        featuresAr: data.featuresAr,
        featuresEn: data.featuresEn,
        architectureAr: data.architectureAr || null,
        architectureEn: data.architectureEn || null,
        year: data.year || null,
        roleAr: data.roleAr || null,
        roleEn: data.roleEn || null,
        companyName: data.companyName || null,
        thumbnail: data.thumbnail,
        gallery: data.gallery,
        liveUrl: data.liveUrl || null,
        githubUrl: data.githubUrl || null,
        scope: data.scope as ProjectScope,
        status: enforcedStatus,
        isFeatured: enforcedFeatured,
        order: data.order,
        categoryId: data.categoryId,
        technologies: {
          set: data.technologyIds.map((id) => ({ id })),
        },
      },
    });

    revalidateProjectRoutes(data.slug);
    if (existing.slug !== data.slug) {
      revalidateProjectRoutes(existing.slug);
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to update project.",
    };
  }
}

/** ADMIN ONLY: Toggle PUBLISHED / DRAFT status */
export async function toggleProjectStatusAction(
  projectId: string,
  nextStatus: "DRAFT" | "PUBLISHED"
): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: { status: nextStatus as ProjectStatus },
      select: { slug: true },
    });

    revalidateProjectRoutes(updated.slug);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Forbidden.",
    };
  }
}

/** ADMIN ONLY: Toggle Featured star */
export async function toggleProjectFeaturedAction(
  projectId: string,
  isFeatured: boolean
): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: { isFeatured },
      select: { slug: true },
    });

    revalidateProjectRoutes(updated.slug);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Forbidden.",
    };
  }
}

/** ADMIN ONLY: Delete project permanently */
export async function deleteProjectAction(
  projectId: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const deleted = await prisma.project.delete({
      where: { id: projectId },
      select: { slug: true },
    });

    revalidateProjectRoutes(deleted.slug);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to delete project.",
    };
  }
}
