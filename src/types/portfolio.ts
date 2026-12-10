export type Locale = "ar" | "en";

export type UserRole = "ADMIN" | "ASSISTANT";
export type ProjectStatus = "DRAFT" | "PUBLISHED";
export type ProjectScope = "AGENCY" | "ENGINEERING";
export type InquirySource = "CLIENT" | "RECRUITER";
export type InquiryStatus = "NEW" | "CONTACTED" | "IN_PROGRESS" | "CLOSED";

export interface CategoryDTO {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  order: number;
  projectCount?: number;
}

export interface TechnologyDTO {
  id: string;
  name: string;
  icon: string | null;
  isHighlighted: boolean;
  techCategoryId: string;
}

export interface TechCategoryDTO {
  id: string;
  nameAr: string;
  nameEn: string;
  order: number;
  technologies: TechnologyDTO[];
}

export interface ProjectDTO {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  challengeAr: string | null;
  challengeEn: string | null;
  solutionAr: string | null;
  solutionEn: string | null;
  metricsAr: string | null;
  metricsEn: string | null;
  featuresAr: string[];
  featuresEn: string[];
  architectureAr: string | null;
  architectureEn: string | null;
  year: string | null;
  roleAr: string | null;
  roleEn: string | null;
  companyName: string | null;
  thumbnail: string;
  gallery: string[];
  liveUrl: string | null;
  githubUrl: string | null;
  scope: ProjectScope;
  status: ProjectStatus;
  isFeatured: boolean;
  order: number;
  category: CategoryDTO;
  technologies: TechnologyDTO[];
}

export interface TestimonialDTO {
  id: string;
  clientName: string;
  roleAr: string;
  roleEn: string;
  contentAr: string;
  contentEn: string;
  avatar: string | null;
  isVisible: boolean;
  projectId: string | null;
}

export interface ExperienceItem {
  id: string;
  company: string;
  roleAr: string;
  roleEn: string;
  employmentTypeAr: string;
  employmentTypeEn: string;
  periodAr: string;
  periodEn: string;
  locationAr: string;
  locationEn: string;
  projectSlug: string;
  projectNames: string[];
  highlightsAr: string[];
  highlightsEn: string[];
}

export interface ArchitectureHighlight {
  id: string;
  eyebrow: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  metrics: Array<{
    value: string;
    labelAr: string;
    labelEn: string;
  }>;
  patterns: string[];
}

export interface ServiceItem {
  id: string;
  categoryFilter: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  deliverablesAr: string[];
  deliverablesEn: string[];
}

export interface ProcessStep {
  step: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
}

export function getLocalizedField(
  locale: Locale,
  arValue: string | null | undefined,
  enValue: string | null | undefined
): string {
  if (locale === "ar") {
    return arValue ?? enValue ?? "";
  }
  return enValue ?? arValue ?? "";
}
