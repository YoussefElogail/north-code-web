import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Lock,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getLocalizedField, type Locale, type ProjectDTO } from "@/types/portfolio";

interface CaseStudyViewProps {
  locale: Locale;
  project: ProjectDTO;
  nextProject: ProjectDTO | null;
}

export async function CaseStudyView({
  locale,
  project,
  nextProject,
}: CaseStudyViewProps) {
  const tCase = await getTranslations({ locale, namespace: "CaseStudy" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });

  const isEngineering = project.scope === "ENGINEERING";
  const backHref = isEngineering ? "/engineering" : "/projects";
  const backLabel = isEngineering
    ? tCommon("backToEngineering")
    : tCommon("backToProjects");

  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;
  const ForwardArrow = locale === "ar" ? ArrowLeft : ArrowRight;

  const title = getLocalizedField(locale, project.titleAr, project.titleEn);
  const summary = getLocalizedField(locale, project.summaryAr, project.summaryEn);
  const challenge = getLocalizedField(
    locale,
    project.challengeAr,
    project.challengeEn
  );
  const solution = getLocalizedField(
    locale,
    project.solutionAr,
    project.solutionEn
  );
  const architecture = getLocalizedField(
    locale,
    project.architectureAr,
    project.architectureEn
  );
  const features =
    locale === "ar" ? project.featuresAr : project.featuresEn;
  const categoryName = getLocalizedField(
    locale,
    project.category.nameAr,
    project.category.nameEn
  );
  const roleLabel = getLocalizedField(locale, project.roleAr, project.roleEn);
  const metricLabel = getLocalizedField(
    locale,
    project.metricsAr,
    project.metricsEn
  );

  const browserLabel = project.liveUrl
    ? project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : tCommon("privateSystem");

  return (
    <article className="bg-nc-midnight bg-nc-grid py-10 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <Link
          href={backHref}
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-nc-muted transition-colors hover:text-white"
        >
          <BackArrow className="h-4 w-4" />
          <span>{backLabel}</span>
        </Link>

        {/* Case Study Hero Header */}
        <header className="mb-10">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge>{categoryName}</Badge>
            {project.year ? <Badge variant="outline">{project.year}</Badge> : null}
            {project.companyName ? (
              <Badge variant="outline">{project.companyName}</Badge>
            ) : null}
            {metricLabel ? <Badge variant="emerald">{metricLabel}</Badge> : null}
          </div>

          <h1 className="font-display text-3xl font-bold leading-tight text-white sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-nc-muted sm:text-lg">
            {summary}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="gap-2">
                  <span>{tCommon("liveDemo")}</span>
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            ) : (
              <span className="inline-flex h-10 items-center gap-2 rounded-lg border border-nc-border bg-nc-surface px-4 text-sm font-medium text-nc-muted">
                <Lock className="h-4 w-4 text-nc-lavender" />
                <span>{tCommon("privateSystem")}</span>
              </span>
            )}

            <Link href={`/contact?project=${project.slug}`}>
              <Button variant="secondary" className="gap-2">
                <span>{tCase("ctaButton")}</span>
                <ForwardArrow className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </header>

        {/* Browser-Framed Hero Visual Showcase */}
        <div className="mb-12 overflow-hidden rounded-2xl border border-nc-border bg-nc-surface shadow-[0_0_48px_rgba(124,58,237,0.16)]">
          <div className="flex items-center justify-between border-b border-nc-border bg-nc-elevated px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            </div>
            <span className="rounded-full border border-nc-border bg-nc-midnight px-3 py-1 font-mono text-[11px] text-nc-muted">
              {browserLabel}
            </span>
            <span className="w-10" />
          </div>

          <div className="relative aspect-[16/10] w-full bg-nc-midnight">
            <Image
              src={project.thumbnail}
              alt={title}
              fill
              sizes="(max-width: 1200px) 100vw, 1152px"
              className="object-cover"
              priority
            />
          </div>
        </div>

        {/* Two-Column Executive Story: Challenge vs Solution & Impact */}
        <ScrollReveal stagger={0.1} className="mb-12 grid gap-6 md:grid-cols-2">
          {challenge ? (
            <SpotlightCard>
              <div className="p-6 sm:p-8">
                <span className="text-xs font-semibold tracking-wider text-nc-lavender uppercase">
                  ✦ {tCase("challenge")}
                </span>
                <p className="mt-3 text-sm leading-relaxed text-nc-muted sm:text-base">
                  {challenge}
                </p>
              </div>
            </SpotlightCard>
          ) : null}

          {solution ? (
            <SpotlightCard highlighted>
              <div className="p-6 sm:p-8">
                <span className="text-xs font-semibold tracking-wider text-nc-lavender uppercase">
                  ✦ {tCase("solution")}
                </span>
                <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
                  {solution}
                </p>
              </div>
            </SpotlightCard>
          ) : null}
        </ScrollReveal>

        {/* Key Capabilities */}
        {features.length > 0 ? (
          <section className="mb-12">
            <h2 className="mb-6 font-display text-2xl font-bold text-white">
              {tCase("features")}
            </h2>
            <ScrollReveal stagger={0.06} className="grid gap-4 sm:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-start gap-3 rounded-2xl border border-nc-border bg-nc-surface p-5"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-nc-lavender" />
                  <p className="text-sm leading-relaxed text-white/90">
                    {feature}
                  </p>
                </div>
              ))}
            </ScrollReveal>
          </section>
        ) : null}

        {/* Architecture Highlight — shown on ENGINEERING case studies only */}
        {isEngineering && architecture ? (
          <section className="mb-12">
            <SpotlightCard>
              <div className="p-6 sm:p-8">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-nc-lavender uppercase">
                  <Cpu className="h-4 w-4" />
                  <span>{tCase("architecture")}</span>
                </div>
                <p className="text-sm leading-relaxed text-nc-muted sm:text-base">
                  {architecture}
                </p>
              </div>
            </SpotlightCard>
          </section>
        ) : null}

        {/* Business Metadata Strip (+ Tech Stack on ENGINEERING projects ONLY) */}
        <section className="mb-12 rounded-2xl border border-nc-border bg-nc-surface p-6">
          <div className="grid gap-6 md:grid-cols-12 md:items-center">
            <div
              className={`grid grid-cols-2 gap-4 sm:grid-cols-3 ${
                isEngineering ? "md:col-span-5" : "md:col-span-12"
              }`}
            >
              {roleLabel ? (
                <div>
                  <p className="text-[11px] font-medium tracking-wider text-nc-muted uppercase">
                    {tCase("role")}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {roleLabel}
                  </p>
                </div>
              ) : null}
              <div>
                <p className="text-[11px] font-medium tracking-wider text-nc-muted uppercase">
                  {tCase("category")}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {categoryName}
                </p>
              </div>
              {project.companyName ? (
                <div>
                  <p className="text-[11px] font-medium tracking-wider text-nc-muted uppercase">
                    {tCase("company")}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {project.companyName}
                  </p>
                </div>
              ) : null}
            </div>

            {isEngineering && project.technologies.length > 0 ? (
              <div className="flex flex-wrap gap-2 md:col-span-7 md:justify-end">
                {project.technologies.map((tech) => (
                  <span
                    key={tech.id}
                    className="rounded-lg border border-nc-border bg-nc-midnight px-3 py-1.5 text-xs font-medium text-nc-lavender"
                  >
                    {tech.name}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* Bottom Contextual CTA + Same-Scope Next Project */}
        <div className="grid gap-6 md:grid-cols-12">
          <div
            className={`rounded-2xl border border-nc-violet/40 bg-nc-surface p-6 sm:p-8 ${
              nextProject ? "md:col-span-7" : "md:col-span-12"
            }`}
          >
            <h2 className="font-display text-2xl font-bold text-white">
              {tCase("ctaTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-nc-muted">
              {tCase("ctaSubtitle")}
            </p>
            <div className="mt-5">
              <Link href={`/contact?project=${project.slug}`}>
                <Button className="gap-2">
                  <span>{tCase("ctaButton")}</span>
                  <ForwardArrow className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          {nextProject ? (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="group md:col-span-5"
            >
              <SpotlightCard className="h-full">
                <div className="flex h-full flex-col justify-between p-6 sm:p-8">
                  <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-nc-lavender uppercase">
                    <span>{tCase("nextProject")}</span>
                    <ForwardArrow className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                  </div>
                  <div className="mt-4">
                    <h3 className="font-display text-xl font-bold text-white group-hover:text-nc-lavender">
                      {getLocalizedField(
                        locale,
                        nextProject.titleAr,
                        nextProject.titleEn
                      )}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs text-nc-muted">
                      {getLocalizedField(
                        locale,
                        nextProject.summaryAr,
                        nextProject.summaryEn
                      )}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
