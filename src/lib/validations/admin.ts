import { z } from "zod";
import type { AdminLocale } from "@/lib/admin-i18n";

export function extractZodFieldErrors(
  error: z.ZodError
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] ? String(issue.path[0]) : "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

const optionalUrlOrPathSchema = (message: string) =>
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => !val || val.startsWith("/") || /^https?:\/\//i.test(val),
      message
    )
    .optional()
    .or(z.literal(""));

const optionalHttpUrlSchema = (message: string) =>
  z
    .string()
    .trim()
    .refine((val) => !val || /^https?:\/\/.+/i.test(val), message)
    .optional()
    .or(z.literal(""));

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export function createLoginSchema(locale: AdminLocale) {
  const isAr = locale === "ar";
  return z.object({
    email: z
      .string()
      .trim()
      .email(isAr ? "يرجى إدخال بريد إلكتروني صحيح" : "Please enter a valid email address"),
    password: z
      .string()
      .min(
        6,
        isAr
          ? "كلمة المرور يجب أن تكون 6 أحرف على الأقل"
          : "Password must be at least 6 characters"
      ),
  });
}

export const projectUpsertSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens"),
  titleAr: z.string().trim().min(2).max(160),
  titleEn: z.string().trim().min(2).max(160),
  summaryAr: z.string().trim().min(10).max(500),
  summaryEn: z.string().trim().min(10).max(500),
  challengeAr: z.string().trim().max(3000).optional().or(z.literal("")),
  challengeEn: z.string().trim().max(3000).optional().or(z.literal("")),
  solutionAr: z.string().trim().max(3000).optional().or(z.literal("")),
  solutionEn: z.string().trim().max(3000).optional().or(z.literal("")),
  metricsAr: z.string().trim().max(120).optional().or(z.literal("")),
  metricsEn: z.string().trim().max(120).optional().or(z.literal("")),
  featuresAr: z.array(z.string().trim().min(1)).default([]),
  featuresEn: z.array(z.string().trim().min(1)).default([]),
  architectureAr: z.string().trim().max(3000).optional().or(z.literal("")),
  architectureEn: z.string().trim().max(3000).optional().or(z.literal("")),
  year: z.string().trim().max(30).optional().or(z.literal("")),
  roleAr: z.string().trim().max(140).optional().or(z.literal("")),
  roleEn: z.string().trim().max(140).optional().or(z.literal("")),
  companyName: z.string().trim().max(120).optional().or(z.literal("")),
  thumbnail: z.string().trim().min(1, "Thumbnail path or URL is required"),
  gallery: z.array(z.string().trim().min(1)).default([]),
  liveUrl: z.string().trim().url().optional().or(z.literal("")),
  githubUrl: z.string().trim().url().optional().or(z.literal("")),
  scope: z.enum(["AGENCY", "ENGINEERING"]),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  order: z.coerce.number().int().min(0).max(999).default(0),
  categoryId: z.string().trim().min(1, "Category is required"),
  technologyIds: z.array(z.string().trim().min(1)).default([]),
});

export function createProjectFormSchema(locale: AdminLocale) {
  const isAr = locale === "ar";
  return z.object({
    slug: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "الرابط المختصر مطلوب (حرفان على الأقل)"
          : "Slug must be at least 2 characters"
      )
      .max(
        100,
        isAr ? "الرابط المختصر طويل جداً" : "Slug must be at most 100 characters"
      )
      .regex(
        /^[a-z0-9-]+$/,
        isAr
          ? "استخدم حروفاً إنجليزية صغيرة وأرقاماً وشرطات (-) فقط"
          : "Use lowercase letters, numbers, or hyphens only"
      ),
    categoryId: z
      .string()
      .trim()
      .min(1, isAr ? "يرجى اختيار التصنيف" : "Category is required"),
    titleEn: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "العنوان الإنجليزي مطلوب (حرفان على الأقل)"
          : "English title must be at least 2 characters"
      )
      .max(160),
    titleAr: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "العنوان العربي مطلوب (حرفان على الأقل)"
          : "Arabic title must be at least 2 characters"
      )
      .max(160),
    summaryEn: z
      .string()
      .trim()
      .min(
        10,
        isAr
          ? "الملخص الإنجليزي يجب أن يكون 10 أحرف على الأقل"
          : "English summary must be at least 10 characters"
      )
      .max(
        500,
        isAr
          ? "الملخص الإنجليزي لا يتجاوز 500 حرف"
          : "English summary must be under 500 characters"
      ),
    summaryAr: z
      .string()
      .trim()
      .min(
        10,
        isAr
          ? "الملخص العربي يجب أن يكون 10 أحرف على الأقل"
          : "Arabic summary must be at least 10 characters"
      )
      .max(
        500,
        isAr
          ? "الملخص العربي لا يتجاوز 500 حرف"
          : "Arabic summary must be under 500 characters"
      ),
    challengeAr: z.string().trim().max(3000).optional().or(z.literal("")),
    challengeEn: z.string().trim().max(3000).optional().or(z.literal("")),
    solutionAr: z.string().trim().max(3000).optional().or(z.literal("")),
    solutionEn: z.string().trim().max(3000).optional().or(z.literal("")),
    metricsAr: z.string().trim().max(120).optional().or(z.literal("")),
    metricsEn: z.string().trim().max(120).optional().or(z.literal("")),
    featuresAr: z.array(z.string().trim().min(1)).default([]),
    featuresEn: z.array(z.string().trim().min(1)).default([]),
    architectureAr: z.string().trim().max(3000).optional().or(z.literal("")),
    architectureEn: z.string().trim().max(3000).optional().or(z.literal("")),
    year: z.string().trim().max(30).optional().or(z.literal("")),
    roleAr: z.string().trim().max(140).optional().or(z.literal("")),
    roleEn: z.string().trim().max(140).optional().or(z.literal("")),
    companyName: z.string().trim().max(120).optional().or(z.literal("")),
    thumbnail: z
      .string()
      .trim()
      .min(
        1,
        isAr
          ? "يرجى إدخال رابط صورة الغلاف أو رفع صورة"
          : "Thumbnail path or URL is required"
      ),
    gallery: z.array(z.string().trim().min(1)).default([]),
    liveUrl: optionalHttpUrlSchema(
      isAr
        ? "رابط الموقع الحي يجب أن يبدأ بـ https:// أو http://"
        : "Live Demo URL must start with https:// or http://"
    ),
    githubUrl: optionalHttpUrlSchema(
      isAr
        ? "رابط GitHub يجب أن يبدأ بـ https:// أو http://"
        : "GitHub URL must start with https:// or http://"
    ),
    scope: z.enum(["AGENCY", "ENGINEERING"]),
    status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
    isFeatured: z.boolean().default(false),
    order: z.coerce.number().int().min(0).max(999).default(0),
    technologyIds: z.array(z.string().trim().min(1)).default([]),
  });
}

export const inquiryUpdateSchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["NEW", "CONTACTED", "IN_PROGRESS", "CLOSED"]),
  notes: z.string().trim().max(4000).optional().or(z.literal("")),
});

export const categoryUpsertSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/),
  nameAr: z.string().trim().min(2).max(80),
  nameEn: z.string().trim().min(2).max(80),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export function createCategorySchema(locale: AdminLocale) {
  const isAr = locale === "ar";
  return z.object({
    slug: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "الرابط المختصر مطلوب (حرفان على الأقل)"
          : "Slug must be at least 2 characters"
      )
      .max(60)
      .regex(
        /^[a-z0-9-]+$/,
        isAr
          ? "استخدم حروفاً إنجليزية صغيرة وأرقاماً وشرطات (-) فقط"
          : "Use lowercase letters, numbers, or hyphens only"
      ),
    nameEn: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "الاسم الإنجليزي مطلوب (حرفان على الأقل)"
          : "English name must be at least 2 characters"
      )
      .max(80),
    nameAr: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "الاسم العربي مطلوب (حرفان على الأقل)"
          : "Arabic name must be at least 2 characters"
      )
      .max(80),
  });
}

export const techCategoryUpsertSchema = z.object({
  nameAr: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().min(2).max(100),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export function createTechCategorySchema(locale: AdminLocale) {
  const isAr = locale === "ar";
  return z.object({
    nameEn: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "اسم الطبقة بالإنجليزية مطلوب"
          : "English layer name must be at least 2 characters"
      )
      .max(100),
    nameAr: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "اسم الطبقة بالعربية مطلوب"
          : "Arabic layer name must be at least 2 characters"
      )
      .max(100),
  });
}

export const technologyUpsertSchema = z.object({
  name: z.string().trim().min(1).max(80),
  icon: z.string().trim().max(40).optional().or(z.literal("")),
  isHighlighted: z.boolean().default(true),
  techCategoryId: z.string().trim().min(1),
});

export function createTechnologySchema(locale: AdminLocale) {
  const isAr = locale === "ar";
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, isAr ? "اسم التقنية مطلوب" : "Technology name is required")
      .max(80),
    techCategoryId: z
      .string()
      .trim()
      .min(1, isAr ? "يرجى اختيار الطبقة" : "Tech layer is required"),
  });
}

export const testimonialCreateSchema = z.object({
  clientName: z.string().trim().min(2).max(100),
  roleAr: z.string().trim().min(2).max(120),
  roleEn: z.string().trim().min(2).max(120),
  contentAr: z.string().trim().min(10).max(1500),
  contentEn: z.string().trim().min(10).max(1500),
  avatar: optionalUrlOrPathSchema(
    "Avatar must be an uploaded path or valid http(s) URL"
  ),
  projectId: z.string().trim().optional().or(z.literal("")),
  isVisible: z.boolean().default(true),
});

export function createTestimonialSchema(locale: AdminLocale) {
  const isAr = locale === "ar";
  return z.object({
    clientName: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "اسم العميل مطلوب (حرفان على الأقل)"
          : "Client name must be at least 2 characters"
      )
      .max(100),
    roleEn: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "المسمى الوظيفي بالإنجليزية مطلوب"
          : "English role must be at least 2 characters"
      )
      .max(120),
    roleAr: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "المسمى الوظيفي بالعربية مطلوب"
          : "Arabic role must be at least 2 characters"
      )
      .max(120),
    avatar: optionalUrlOrPathSchema(
      isAr
        ? "رابط الصورة غير صالح (ارفع صورة أو أدخل رابطاً يبدأ بـ / أو https://)"
        : "Avatar must be an uploaded path or valid http(s) URL"
    ),
    projectId: z.string().trim().optional().or(z.literal("")),
    contentEn: z
      .string()
      .trim()
      .min(
        10,
        isAr
          ? "رأي العميل بالإنجليزية يجب أن يكون 10 أحرف على الأقل"
          : "English quote must be at least 10 characters"
      )
      .max(1500),
    contentAr: z
      .string()
      .trim()
      .min(
        10,
        isAr
          ? "رأي العميل بالعربية يجب أن يكون 10 أحرف على الأقل"
          : "Arabic quote must be at least 10 characters"
      )
      .max(1500),
    isVisible: z.boolean().default(true),
  });
}

export const teamMemberCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["ADMIN", "ASSISTANT"]),
});

export function createTeamMemberSchema(locale: AdminLocale) {
  const isAr = locale === "ar";
  return z.object({
    name: z
      .string()
      .trim()
      .min(
        2,
        isAr
          ? "الاسم الكامل مطلوب (حرفان على الأقل)"
          : "Full name must be at least 2 characters"
      )
      .max(100),
    email: z
      .string()
      .trim()
      .email(
        isAr
          ? "يرجى إدخال بريد إلكتروني صحيح"
          : "Please enter a valid email address"
      ),
    password: z
      .string()
      .min(
        8,
        isAr
          ? "كلمة المرور يجب أن تكون 8 أحرف على الأقل"
          : "Password must be at least 8 characters"
      ),
    role: z.enum(["ADMIN", "ASSISTANT"]),
  });
}

export type ProjectUpsertInput = z.input<typeof projectUpsertSchema>;
