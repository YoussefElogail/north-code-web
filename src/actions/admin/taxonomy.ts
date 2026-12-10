"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/queries";
import {
  categoryUpsertSchema,
  techCategoryUpsertSchema,
  technologyUpsertSchema,
} from "@/lib/validations/admin";

function revalidateTaxonomy() {
  revalidateTag(CACHE_TAGS.categories, "max");
  revalidateTag(CACHE_TAGS.technologies, "max");
  revalidateTag(CACHE_TAGS.projects, "max");
  revalidatePath("/ar/projects");
  revalidatePath("/en/projects");
  revalidatePath("/ar/engineering");
  revalidatePath("/en/engineering");
  revalidatePath("/admin/taxonomy");
  revalidatePath("/admin/projects");
}

export async function createCategoryAction(rawInput: {
  slug: string;
  nameAr: string;
  nameEn: string;
  order?: number;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const parsed = categoryUpsertSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid category.",
      };
    }

    await prisma.category.create({ data: parsed.data });
    revalidateTaxonomy();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to create category.",
    };
  }
}

export async function deleteCategoryAction(
  categoryId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const projectCount = await prisma.project.count({
      where: { categoryId },
    });
    if (projectCount > 0) {
      return {
        ok: false,
        error: "Cannot delete a category that still has linked projects.",
      };
    }

    await prisma.category.delete({ where: { id: categoryId } });
    revalidateTaxonomy();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to delete category.",
    };
  }
}

export async function createTechCategoryAction(rawInput: {
  nameAr: string;
  nameEn: string;
  order?: number;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const parsed = techCategoryUpsertSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid tech layer.",
      };
    }

    await prisma.techCategory.create({ data: parsed.data });
    revalidateTaxonomy();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to create tech layer.",
    };
  }
}

export async function createTechnologyAction(rawInput: {
  name: string;
  icon?: string;
  isHighlighted?: boolean;
  techCategoryId: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const parsed = technologyUpsertSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid technology.",
      };
    }

    await prisma.technology.create({
      data: {
        name: parsed.data.name,
        icon: parsed.data.icon || null,
        isHighlighted: parsed.data.isHighlighted,
        techCategoryId: parsed.data.techCategoryId,
      },
    });

    revalidateTaxonomy();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to create technology.",
    };
  }
}

export async function deleteTechnologyAction(
  technologyId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    await prisma.technology.delete({ where: { id: technologyId } });
    revalidateTaxonomy();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to delete technology.",
    };
  }
}
