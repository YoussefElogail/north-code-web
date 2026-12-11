import { z } from "zod";
import type { Locale } from "@/types/portfolio";

export const PROJECT_TYPE_VALUES = [
  "ecommerce",
  "saas-erp",
  "corporate",
  "hiring",
] as const;

export type ProjectTypeValue = (typeof PROJECT_TYPE_VALUES)[number];

export const PROJECT_TYPE_OPTIONS: Array<{
  value: ProjectTypeValue;
  labelAr: string;
  labelEn: string;
}> = [
  {
    value: "ecommerce",
    labelAr: "متجر إلكتروني",
    labelEn: "E-Commerce Store",
  },
  {
    value: "saas-erp",
    labelAr: "منصة SaaS أو نظام ERP",
    labelEn: "SaaS / ERP System",
  },
  {
    value: "corporate",
    labelAr: "موقع شركة / صفحة هبوط",
    labelEn: "Company Website",
  },
  {
    value: "hiring",
    labelAr: "توظيف / تعاون تقني",
    labelEn: "Hiring / Tech Collaboration",
  },
];

export const BUDGET_RANGE_OPTIONS: Array<{
  value: string;
  labelAr: string;
  labelEn: string;
}> = [
  { value: "< $1,000", labelAr: "أقل من $1,000", labelEn: "< $1,000" },
  { value: "$1,000 - $3,000", labelAr: "$1,000 – $3,000", labelEn: "$1,000 – $3,000" },
  { value: "$3,000 - $7,000", labelAr: "$3,000 – $7,000", labelEn: "$3,000 – $7,000" },
  { value: "$7,000+ / Custom", labelAr: "$7,000+ / مخصص", labelEn: "$7,000+ / Custom" },
  { value: "Flexible / Not sure", labelAr: "مرن / غير محدد", labelEn: "Flexible / Not sure" },
];

export function createInquirySchema(locale: Locale) {
  const isAr = locale === "ar";
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, {
        message: isAr
          ? "يرجى كتابة الاسم (حرفان على الأقل)"
          : "Name must be at least 2 characters",
      })
      .max(100, {
        message: isAr ? "الاسم طويل جداً" : "Name is too long",
      }),
    phone: z
      .string()
      .trim()
      .min(7, {
        message: isAr
          ? "يرجى إدخال رقم هاتف أو واتساب صحيح"
          : "Please provide a valid phone or WhatsApp number",
      })
      .max(30, {
        message: isAr ? "رقم الهاتف غير صحيح" : "Phone number is too long",
      }),
    email: z
      .string()
      .trim()
      .email({
        message: isAr
          ? "صيغة البريد الإلكتروني غير صحيحة"
          : "Please enter a valid email address",
      })
      .optional()
      .or(z.literal("")),
    companyName: z.string().trim().max(120).optional().or(z.literal("")),
    projectType: z.enum(PROJECT_TYPE_VALUES),
    budgetRange: z.string().trim().max(60).optional().or(z.literal("")),
    message: z
      .string()
      .trim()
      .min(10, {
        message: isAr
          ? "يرجى كتابة نبذة لا تقل عن 10 أحرف عن مشروعك"
          : "Please share at least 10 characters about your project",
      })
      .max(2500, {
        message: isAr
          ? "الرسالة تجاوزت الحد المسموح"
          : "Message exceeds maximum length",
      }),
    relatedProjectSlug: z.string().trim().max(120).optional().or(z.literal("")),
    locale: z.enum(["ar", "en"]).optional().default(locale),
    recaptchaToken: z.string().max(4000).optional().or(z.literal("")),
    /** Honeypot trap — legitimate users never fill this field */
    website: z.string().max(200).optional().or(z.literal("")),
  });
}

export const inquirySchema = createInquirySchema("en");

export type InquiryFormValues = z.input<typeof inquirySchema>;
