import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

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

export const techCategoryUpsertSchema = z.object({
  nameAr: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().min(2).max(100),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const technologyUpsertSchema = z.object({
  name: z.string().trim().min(1).max(80),
  icon: z.string().trim().max(40).optional().or(z.literal("")),
  isHighlighted: z.boolean().default(true),
  techCategoryId: z.string().trim().min(1),
});

export const testimonialCreateSchema = z.object({
  clientName: z.string().trim().min(2).max(100),
  roleAr: z.string().trim().min(2).max(120),
  roleEn: z.string().trim().min(2).max(120),
  contentAr: z.string().trim().min(10).max(1500),
  contentEn: z.string().trim().min(10).max(1500),
  projectId: z.string().trim().optional().or(z.literal("")),
  isVisible: z.boolean().default(true),
});

export const teamMemberCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["ADMIN", "ASSISTANT"]),
});

export type ProjectUpsertInput = z.input<typeof projectUpsertSchema>;
