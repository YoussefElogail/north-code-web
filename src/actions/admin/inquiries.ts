"use server";

import { revalidatePath } from "next/cache";
import { InquiryStatus } from "@prisma/client";
import { z } from "zod";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { sendClientStatusUpdateEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { inquiryUpdateSchema } from "@/lib/validations/admin";
import type { InquirySource as InquirySourceDTO, InquiryStatus as InquiryStatusDTO, Locale } from "@/types/portfolio";

const updateWithNotifySchema = inquiryUpdateSchema.extend({
  notifyClient: z.boolean().optional().default(false),
  clientMessage: z.string().trim().max(1500).optional().or(z.literal("")),
  locale: z.enum(["ar", "en"]).optional().default("ar"),
});

const notifyOnlySchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"]),
  clientMessage: z.string().trim().max(1500).optional().or(z.literal("")),
  locale: z.enum(["ar", "en"]).optional().default("ar"),
});

/**
 * STAFF (ADMIN or ASSISTANT): Update pipeline status and internal follow-up notes,
 * with optional automated email status notification to the client.
 */
export async function updateInquiryAction(rawInput: {
  id: string;
  status: "NEW" | "CONTACTED" | "IN_PROGRESS" | "CLOSED";
  notes?: string;
  notifyClient?: boolean;
  clientMessage?: string;
  locale?: Locale;
}): Promise<
  | { ok: true; emailSent: boolean; emailSkipped?: boolean }
  | { ok: false; error: string }
> {
  try {
    await requireStaff();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const parsed = updateWithNotifySchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid inquiry update.",
      };
    }

    const updated = await prisma.inquiry.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status as InquiryStatus,
        notes: parsed.data.notes || null,
      },
    });

    let emailSent = false;
    let emailSkipped = false;

    if (parsed.data.notifyClient && updated.email) {
      const result = await sendClientStatusUpdateEmail({
        referenceCode: updated.referenceCode,
        source: updated.source as InquirySourceDTO,
        status: updated.status as InquiryStatusDTO,
        name: updated.name,
        email: updated.email,
        projectType: updated.projectType,
        clientMessage: parsed.data.clientMessage || null,
        locale: parsed.data.locale,
      });
      emailSent = result.sent;
      emailSkipped = Boolean(result.skipped);
    }

    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
    return { ok: true, emailSent, emailSkipped };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to update inquiry.",
    };
  }
}

/**
 * STAFF: Send a branded status-update email immediately to a client (and persist the status).
 */
export async function notifyInquiryClientAction(rawInput: {
  id: string;
  status: "NEW" | "CONTACTED" | "IN_PROGRESS" | "CLOSED";
  clientMessage?: string;
  locale?: Locale;
}): Promise<
  | { ok: true; emailSent: boolean; emailSkipped?: boolean; error?: string }
  | { ok: false; error: string }
> {
  try {
    await requireStaff();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const parsed = notifyOnlySchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid notification data.",
      };
    }

    const updated = await prisma.inquiry.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status as InquiryStatus },
    });

    if (!updated.email) {
      return {
        ok: false,
        error:
          parsed.data.locale === "ar"
            ? "هذا العميل لم يترك بريداً إلكترونياً — استخدم أيقونة واتساب بدلاً من ذلك."
            : "This client did not provide an email address — use WhatsApp instead.",
      };
    }

    const result = await sendClientStatusUpdateEmail({
      referenceCode: updated.referenceCode,
      source: updated.source as InquirySourceDTO,
      status: updated.status as InquiryStatusDTO,
      name: updated.name,
      email: updated.email,
      projectType: updated.projectType,
      clientMessage: parsed.data.clientMessage || null,
      locale: parsed.data.locale,
    });

    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");

    return {
      ok: true,
      emailSent: result.sent,
      emailSkipped: result.skipped,
      error: result.error,
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to notify client via email.",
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
