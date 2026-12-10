import { Suspense } from "react";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProjectsDirectory } from "@/components/projects/ProjectsDirectory";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getAgencyProjects, getCategories } from "@/lib/queries";
import type { Locale } from "@/types/portfolio";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ProjectsPage" });
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;

  const t = await getTranslations({ locale, namespace: "ProjectsPage" });
  const ArrowIcon = typedLocale === "ar" ? ArrowLeft : ArrowRight;

  // Strictly fetch AGENCY-scoped projects for the public North Code directory
  const [agencyProjects, categories] = await Promise.all([
    getAgencyProjects(),
    getCategories("AGENCY"),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-nc-midnight">
      <Navbar />
      <main className="relative flex-1 bg-nc-grid py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <Badge className="mb-4">{t("eyebrow")}</Badge>
            <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
              {t("title")}
            </h1>
            <p className="mt-4 text-base text-nc-muted sm:text-lg">
              {t("subtitle")}
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-2xl border border-nc-border bg-nc-surface" />
            }
          >
            <ProjectsDirectory
              locale={typedLocale}
              projects={agencyProjects}
              categories={categories}
            />
          </Suspense>

          {/* Bottom Conversion Strip */}
          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-nc-border bg-nc-surface p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                {t("bottomTitle")}
              </h2>
              <p className="mt-1.5 text-sm text-nc-muted">{t("bottomSubtitle")}</p>
            </div>
            <Link href="/contact" className="shrink-0">
              <Button className="gap-2">
                <span>{t("bottomCta")}</span>
                <ArrowIcon className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer locale={typedLocale} />
      <FloatingWhatsApp />
    </div>
  );
}
