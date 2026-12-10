"use server";

import { revalidatePath } from "next/cache";
import { InquiryStatus } from "@prisma/client";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { inquiryUpdateSchema } from "@/lib/validations/admin";

/**
 * STAFF (ADMIN or ASSISTANT): Update pipeline status and internal follow-up notes.
 */
export async function updateInquiryAction(rawInput: {
  id: string;
  status: "NEW" | "CONTACTED" | "IN_PROGRESS" | "CLOSED";
  notes?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireStaff();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const parsed = inquiryUpdateSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid inquiry update.",
      };
    }

    await prisma.inquiry.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status as InquiryStatus,
        notes: parsed.data.notes || null,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to update inquiry.",
    };
  }
}

/**
 * ADMIN ONLY: Permanently delete an inquiry record.
 */
export async function deleteInquiryAction(
  inquiryId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    await prisma.inquiry.delete({ where: { id: inquiryId } });
    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Forbidden.",
    };
  }
}
