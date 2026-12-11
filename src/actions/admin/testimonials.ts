"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/queries";
import { testimonialCreateSchema } from "@/lib/validations/admin";

function revalidateTestimonials() {
  revalidateTag(CACHE_TAGS.testimonials, "max");
  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/admin/testimonials");
}

export async function createTestimonialAction(rawInput: {
  clientName: string;
  roleAr: string;
  roleEn: string;
  contentAr: string;
  contentEn: string;
  avatar?: string;
  projectId?: string;
  isVisible?: boolean;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const parsed = testimonialCreateSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid testimonial data.",
      };
    }

    await prisma.testimonial.create({
      data: {
        clientName: parsed.data.clientName,
        roleAr: parsed.data.roleAr,
        roleEn: parsed.data.roleEn,
        contentAr: parsed.data.contentAr,
        contentEn: parsed.data.contentEn,
        avatar: parsed.data.avatar || null,
        projectId: parsed.data.projectId || null,
        isVisible: parsed.data.isVisible,
      },
    });

    revalidateTestimonials();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to add testimonial.",
    };
  }
}

export async function updateTestimonialAvatarAction(
  testimonialId: string,
  avatar: string | null
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const cleaned = avatar?.trim() ?? "";
    if (
      cleaned &&
      !cleaned.startsWith("/") &&
      !/^https?:\/\//i.test(cleaned)
    ) {
      return {
        ok: false,
        error: "Avatar must be an uploaded path or valid http(s) URL.",
      };
    }

    await prisma.testimonial.update({
      where: { id: testimonialId },
      data: { avatar: cleaned || null },
    });

    revalidateTestimonials();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to update client photo.",
    };
  }
}

export async function toggleTestimonialVisibilityAction(
  testimonialId: string,
  isVisible: boolean
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    await prisma.testimonial.update({
      where: { id: testimonialId },
      data: { isVisible },
    });

    revalidateTestimonials();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to update visibility.",
    };
  }
}

export async function deleteTestimonialAction(
  testimonialId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    await prisma.testimonial.delete({ where: { id: testimonialId } });
    revalidateTestimonials();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to delete testimonial.",
    };
  }
}
