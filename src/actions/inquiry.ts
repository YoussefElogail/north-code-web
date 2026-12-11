"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { InquirySource } from "@prisma/client";
import { siteConfig } from "@/config/site";
import {
  sendClientConfirmationEmail,
  sendInquiryNotificationEmail,
} from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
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
      clientEmailSent: boolean;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Handles public lead & recruiter submissions:
 * 1. Applies per-IP rate limiting + verifies Google reCAPTCHA v2 token.
 * 2. Persists to PostgreSQL (with 1 automatic retry for pooled connection resets)
 *    and revalidates /admin & /admin/inquiries immediately.
 * 3. Sends branded notification email to Founder (CLIENT->Business, RECRUITER->Personal)
 *    and confirmation email to Client (with Reference ID & WhatsApp continuation link).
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
        activeLocale === "ar"
          ? `تم إرسال عدة طلبات مؤخراً. يرجى المحاولة بعد ${rate.retryAfterSeconds} ثانية.`
          : `Too many requests. Please try again in ${rate.retryAfterSeconds} seconds.`,
    };
  }

  const captchaResult = await verifyRecaptchaToken(
    data.recaptchaToken,
    clientIp
  );
  if (!captchaResult.ok) {
    return {
      ok: false,
      error:
        activeLocale === "ar"
          ? "فشل التحقق من reCAPTCHA. يرجى المحاولة مرة أخرى."
          : "reCAPTCHA verification failed. Please try again.",
    };
  }

  let referenceCode = generateReferenceCode();

  if (prisma) {
    let saved = false;
    let lastError: unknown = null;

    for (let dbAttempt = 0; dbAttempt < 2 && !saved; dbAttempt++) {
      try {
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
        saved = true;
      } catch (error) {
        lastError = error;
        console.warn(`Inquiry DB insert attempt ${dbAttempt + 1} failed:`, error);
      }
    }

    if (!saved) {
      console.error("Database inquiry insert failed after retry:", lastError);
      return {
        ok: false,
        error:
          activeLocale === "ar"
            ? "تعذر حفظ الطلب مؤقتاً، يرجى المحاولة مرة أخرى."
            : "Could not save your request right now. Please try again.",
      };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/inquiries");
  }

  const typeOption = PROJECT_TYPE_OPTIONS.find(
    (opt) => opt.value === data.projectType
  );
  const typeLabel =
    activeLocale === "ar"
      ? typeOption?.labelAr ?? data.projectType
      : typeOption?.labelEn ?? data.projectType;

  const targetPhone =
    source === "RECRUITER"
      ? siteConfig.personal.whatsappDigits
      : siteConfig.agency.whatsappDigits;

  const waMessage =
    activeLocale === "ar"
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

  const whatsappUrl = buildWhatsAppUrl(targetPhone, waMessage);

  const emailPayload = {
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
    locale: activeLocale,
    whatsappUrl,
  } as const;

  const adminEmailResult = await sendInquiryNotificationEmail(emailPayload);
  const clientEmailResult = data.email
    ? await sendClientConfirmationEmail(emailPayload)
    : { sent: false, skipped: true };

  console.info("[inquiry]", referenceCode, {
    adminEmailSent: adminEmailResult.sent,
    clientEmailSent: clientEmailResult.sent,
  });

  return {
    ok: true,
    referenceCode,
    source,
    whatsappUrl,
    clientEmailSent: Boolean(clientEmailResult.sent),
  };
}
