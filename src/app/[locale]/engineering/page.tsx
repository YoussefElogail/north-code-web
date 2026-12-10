import { Suspense } from "react";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Mail, Phone } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArchitectureHighlights } from "@/components/engineering/ArchitectureHighlights";
import { EngineeringHeader } from "@/components/engineering/EngineeringHeader";
import { EngineeringHero } from "@/components/engineering/EngineeringHero";
import { ExperienceTimeline } from "@/components/engineering/ExperienceTimeline";
import { TechStackGrid } from "@/components/engineering/TechStackGrid";
import { Footer } from "@/components/layout/Footer";
import { ProjectsDirectory } from "@/components/projects/ProjectsDirectory";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import {
  getActiveCvSetting,
  getAllEngineeringProjects,
  getCategories,
  getTechCategories,
} from "@/lib/queries";
import { buildWhatsAppUrl } from "@/lib/utils";
import type { Locale } from "@/types/portfolio";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";
  return {
    title: isAr
      ? "يوسف العجيل — الملف الهندسي والمعماري"
      : "Youssef El-Ogail — Technical Engineering Profile",
    description: isAr
      ? "الخبرات الإنتاجية والمشاريع الهندسية والبنية التقنية ليوسف محمد العجيل."
      : "Production architecture, engineering case studies, and full-stack experience of Youssef Mohamed El-Ogail.",
    // Hard noindex so recruiters access via direct link without search engine indexing
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function EngineeringPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;

  const t = await getTranslations({ locale, namespace: "Engineering" });
  const ArrowIcon = typedLocale === "ar" ? ArrowLeft : ArrowRight;

  const [allProjects, categories, techCategories, cvSetting] = await Promise.all([
    getAllEngineeringProjects(),
    getCategories("ALL"),
    getTechCategories(),
    getActiveCvSetting(),
  ]);

  const personalWaHref = buildWhatsAppUrl(
    siteConfig.personal.whatsappDigits,
    typedLocale === "ar"
      ? "مرحباً يوسف، أتواصل معك بعد الاطلاع على ملفك الهندسي."
      : "Hi Youssef, reaching out after reviewing your engineering profile."
  );

  return (
    <div className="flex min-h-screen flex-col bg-nc-midnight">
      <EngineeringHeader locale={typedLocale} cvUrl={cvSetting.url} />

      <main className="flex-1">
        <EngineeringHero locale={typedLocale} cvUrl={cvSetting.url} />
        <TechStackGrid locale={typedLocale} techCategories={techCategories} />
        <ArchitectureHighlights locale={typedLocale} />
        <ExperienceTimeline locale={typedLocale} />

        {/* All 6 Real Production Projects with Employer Attribution */}
        <section className="border-t border-nc-border/70 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <span className="font-mono text-xs font-semibold tracking-wider text-nc-lavender uppercase">
                  {t("projectsEyebrow")}
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                  {t("projectsTitle")}
                </h2>
              </div>
              <p className="max-w-md text-sm text-nc-muted">
                {t("projectsSubtitle")}
              </p>
            </div>

            <Suspense
              fallback={
                <div className="h-64 animate-pulse rounded-2xl border border-nc-border bg-nc-surface" />
              }
            >
              <ProjectsDirectory
                locale={typedLocale}
                projects={allProjects}
                categories={categories}
                filterLayoutId="engineeringFilterPill"
                showCompanyBadge
              />
            </Suspense>
          </div>
        </section>

        {/* Bottom Direct Recruiter & CTO Strip */}
        <section className="border-t border-nc-border/70 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-nc-violet/40 bg-nc-surface p-6 sm:p-8 lg:flex-row lg:items-center">
              <div>
                <span className="font-mono text-xs font-semibold tracking-wider text-nc-lavender uppercase">
                  {t("recruiterCtaEyebrow")}
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-white">
                  {t("recruiterCtaTitle")}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-5 text-sm text-nc-muted">
                  <a
                    href={`mailto:${siteConfig.personal.email}`}
                    className="inline-flex items-center gap-2 transition-colors hover:text-white"
                  >
                    <Mail className="h-4 w-4 text-nc-lavender" />
                    <span dir="ltr">{siteConfig.personal.email}</span>
                  </a>
                  <a
                    href={personalWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-white"
                  >
                    <Phone className="h-4 w-4 text-emerald-400" />
                    <span dir="ltr">{siteConfig.personal.phoneDisplay}</span>
                  </a>
                </div>
              </div>

              <Link href="/" className="shrink-0">
                <Button variant="secondary" className="gap-2">
                  <span>{t("backToStudio")}</span>
                  <ArrowIcon className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer locale={typedLocale} />
    </div>
  );
}
