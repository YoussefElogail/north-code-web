"use server";

import { headers } from "next/headers";
import { InquirySource } from "@prisma/client";
import { siteConfig } from "@/config/site";
import { sendInquiryNotificationEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { buildWhatsAppUrl, generateReferenceCode } from "@/lib/utils";
import {
  createInquirySchema,
  PROJECT_TYPE_OPTIONS,
  type InquiryFormValues,
} from "@/lib/validations/inquiry";
import type { InquirySource as InquirySourceDTO } from "@/types/portfolio";

export type SubmitInquiryResult =
  | {
      ok: true;
      referenceCode: string;
      source: InquirySourceDTO;
      whatsappUrl: string;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Handles public lead & recruiter submissions:
 * 1. Rejects bots silently via hidden honeypot field.
 * 2. Applies per-IP rate limiting.
 * 3. Routes "hiring" inquiries to Personal WhatsApp & Personal Email (RECRUITER),
 *    and agency/project inquiries to North Code Business WhatsApp & Email (CLIENT).
 */
export async function submitInquiryAction(
  rawInput: InquiryFormValues
): Promise<SubmitInquiryResult> {
  const activeLocale = rawInput.locale === "en" ? "en" : "ar";
  const parsed = createInquirySchema(activeLocale).safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      error:
        firstIssue?.message ??
        (activeLocale === "ar"
          ? "يرجى التحقق من الحقول المطلوبة."
          : "Please verify all required fields."),
    };
  }

  const data = parsed.data;
  const source: InquirySourceDTO =
    data.projectType === "hiring" ? "RECRUITER" : "CLIENT";

  // Silent honeypot success to deter spam bots without triggering retries
  if (data.website && data.website.trim().length > 0) {
    const fallbackCode = generateReferenceCode();
    return {
      ok: true,
      referenceCode: fallbackCode,
      source,
      whatsappUrl: buildWhatsAppUrl(
        siteConfig.agency.whatsappDigits,
        `Ref: ${fallbackCode}`
      ),
    };
  }

  const headerList = await headers();
  const clientIp =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "unknown";

  const rate = checkRateLimit(`inquiry:${clientIp}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return {
      ok: false,
      error:
        data.locale === "ar"
          ? `تم إرسال عدة طلبات مؤخراً. يرجى المحاولة بعد ${rate.retryAfterSeconds} ثانية.`
          : `Too many requests. Please try again in ${rate.retryAfterSeconds} seconds.`,
    };
  }

  let referenceCode = generateReferenceCode();

  if (prisma) {
    try {
      // Ensure unique referenceCode collision safety
      for (let attempt = 0; attempt < 3; attempt++) {
        const existing = await prisma.inquiry.findUnique({
          where: { referenceCode },
          select: { id: true },
        });
        if (!existing) break;
        referenceCode = generateReferenceCode();
      }

      await prisma.inquiry.create({
        data: {
          referenceCode,
          source: source as InquirySource,
          name: data.name,
          phone: data.phone,
          email: data.email || null,
          companyName: data.companyName || null,
          projectType: data.projectType,
          budgetRange: data.budgetRange || null,
          message: data.message,
          relatedProjectSlug: data.relatedProjectSlug || null,
        },
      });
    } catch (error) {
      console.warn("Database insert skipped/failed (fallback active):", error);
    }
  }

  // Non-blocking email dispatch (gracefully skips when RESEND_API_KEY is unset)
  await sendInquiryNotificationEmail({
    referenceCode,
    source,
    name: data.name,
    phone: data.phone,
    email: data.email || null,
    companyName: data.companyName || null,
    projectType: data.projectType,
    budgetRange: data.budgetRange || null,
    message: data.message,
    relatedProjectSlug: data.relatedProjectSlug || null,
  });

  const typeOption = PROJECT_TYPE_OPTIONS.find(
    (opt) => opt.value === data.projectType
  );
  const typeLabel =
    data.locale === "ar"
      ? typeOption?.labelAr ?? data.projectType
      : typeOption?.labelEn ?? data.projectType;

  const targetPhone =
    source === "RECRUITER"
      ? siteConfig.personal.whatsappDigits
      : siteConfig.agency.whatsappDigits;

  const waMessage =
    data.locale === "ar"
      ? [
          `مرحباً${source === "RECRUITER" ? " يوسف" : " فريق North Code"} ✦`,
          `كود المتابعة: ${referenceCode}`,
          `الاسم: ${data.name}`,
          `النوع: ${typeLabel}`,
          data.budgetRange ? `الميزانية: ${data.budgetRange}` : null,
          `التفاصيل: ${data.message}`,
        ]
          .filter(Boolean)
          .join("\n")
      : [
          `Hello${source === "RECRUITER" ? " Youssef" : " North Code Team"} ✦`,
          `Reference Code: ${referenceCode}`,
          `Name: ${data.name}`,
          `Type: ${typeLabel}`,
          data.budgetRange ? `Budget: ${data.budgetRange}` : null,
          `Brief: ${data.message}`,
        ]
          .filter(Boolean)
          .join("\n");

  return {
    ok: true,
    referenceCode,
    source,
    whatsappUrl: buildWhatsAppUrl(targetPhone, waMessage),
  };
}
