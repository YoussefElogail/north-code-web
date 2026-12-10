import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { EngineeringHeader } from "@/components/engineering/EngineeringHeader";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CaseStudyView } from "@/components/projects/CaseStudyView";
import { routing } from "@/i18n/routing";
import {
  getActiveCvSetting,
  getAgencyProjects,
  getAllEngineeringProjects,
  getProjectBySlug,
} from "@/lib/queries";
import { getLocalizedField, type Locale } from "@/types/portfolio";

export async function generateStaticParams() {
  const projects = await getAllEngineeringProjects();
  return routing.locales.flatMap((locale) =>
    projects.map((project) => ({
      locale,
      slug: project.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: "Not Found" };
  }

  const typedLocale = locale as Locale;
  const title = getLocalizedField(typedLocale, project.titleAr, project.titleEn);
  const description = getLocalizedField(
    typedLocale,
    project.summaryAr,
    project.summaryEn
  );

  return {
    title,
    description,
    // Strictly prevent search indexing on company/employer engineering projects
    ...(project.scope === "ENGINEERING"
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;

  const project = await getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  // Keep Next Project links strictly inside the same audience scope
  const sameScopeProjects =
    project.scope === "ENGINEERING"
      ? await getAllEngineeringProjects()
      : await getAgencyProjects();

  const currentIndex = sameScopeProjects.findIndex((p) => p.slug === slug);
  const nextProject =
    sameScopeProjects.length > 1 && currentIndex >= 0
      ? (sameScopeProjects[(currentIndex + 1) % sameScopeProjects.length] ?? null)
      : null;

  const isEngineering = project.scope === "ENGINEERING";
  const cvSetting = isEngineering ? await getActiveCvSetting() : null;

  return (
    <div className="flex min-h-screen flex-col bg-nc-midnight">
      {isEngineering ? (
        <EngineeringHeader locale={typedLocale} cvUrl={cvSetting?.url} />
      ) : (
        <Navbar />
      )}
      <main className="flex-1">
        <CaseStudyView
          locale={typedLocale}
          project={project}
          nextProject={nextProject}
        />
      </main>
      <Footer locale={typedLocale} />
      {!isEngineering ? <FloatingWhatsApp /> : null}
    </div>
  );
}
