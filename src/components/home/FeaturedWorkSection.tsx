import Image from "next/image";
import { ArrowLeft, ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getLocalizedField, type Locale, type ProjectDTO } from "@/types/portfolio";

interface FeaturedWorkSectionProps {
  locale: Locale;
  projects: ProjectDTO[];
}

/**
 * Showcases North Code AGENCY projects ONLY (currently SIDR PARFUMS).
 * When 1 project is published, displays a Flagship Spotlight + Custom Project CTA
 * so the grid remains visually balanced without exposing employer projects.
 */
export async function FeaturedWorkSection({
  locale,
  projects,
}: FeaturedWorkSectionProps) {
  const t = await getTranslations({ locale, namespace: "FeaturedWork" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  const flagship = projects[0];

  return (
    <section className="border-t border-nc-border/60 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold tracking-[0.14em] text-nc-lavender uppercase">
              {t("eyebrow")}
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-3 text-base text-nc-muted">{t("subtitle")}</p>
          </div>

          <Link href="/projects" className="shrink-0">
            <Button variant="outline" className="gap-2">
              <span>{t("allProjectsCta")}</span>
              <ArrowIcon className="h-4 w-4" />
            </Button>
          </Link>
        </ScrollReveal>

        {projects.length === 1 && flagship ? (
          <ScrollReveal stagger={0.1} className="grid gap-6 lg:grid-cols-12">
            {/* Flagship Spotlight: SIDR PARFUMS */}
            <SpotlightCard highlighted className="lg:col-span-8">
              <div className="grid h-full gap-6 p-6 sm:p-8 md:grid-cols-12 md:items-center">
                <Link
                  href={`/projects/${flagship.slug}`}
                  className="group/thumb relative aspect-[16/11] w-full overflow-hidden rounded-xl border border-nc-border bg-nc-midnight md:col-span-6"
                >
                  <Image
                    src={flagship.thumbnail}
                    alt={getLocalizedField(locale, flagship.titleAr, flagship.titleEn)}
                    fill
                    sizes="(max-width: 768px) 100vw, 45vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                </Link>

                <div className="flex flex-col md:col-span-6">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge variant="gradient">{t("flagshipBadge")}</Badge>
                    <Badge variant="outline">
                      {getLocalizedField(
                        locale,
                        flagship.category.nameAr,
                        flagship.category.nameEn
                      )}
                    </Badge>
                  </div>

                  <h3 className="font-display text-2xl font-bold text-white">
                    {getLocalizedField(locale, flagship.titleAr, flagship.titleEn)}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-nc-muted">
                    {getLocalizedField(locale, flagship.summaryAr, flagship.summaryEn)}
                  </p>

                  {flagship.metricsAr || flagship.metricsEn ? (
                    <div className="mt-4">
                      <Badge>
                        {getLocalizedField(locale, flagship.metricsAr, flagship.metricsEn)}
                      </Badge>
                    </div>
                  ) : null}

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link href={`/projects/${flagship.slug}`}>
                      <Button size="sm" className="nc-btn-shimmer gap-1.5">
                        <span>{tCommon("viewCaseStudy")}</span>
                        <ArrowIcon className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    {flagship.liveUrl ? (
                      <a
                        href={flagship.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="outline" size="sm" className="gap-1.5">
                          <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                          </span>
                          <span>{tCommon("liveDemo")}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </SpotlightCard>

            {/* Companion Conversion Slot */}
            <SpotlightCard className="lg:col-span-4">
              <div className="flex h-full flex-col justify-between p-6 sm:p-8">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-nc-lavender uppercase">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                    {t("nextSlotEyebrow")}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold text-white">
                    {t("nextSlotTitle")}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-nc-muted">
                    {t("nextSlotDesc")}
                  </p>
                </div>

                <div className="mt-8">
                  <Link href="/contact">
                    <Button variant="secondary" className="w-full gap-2">
                      <span>{t("nextSlotCta")}</span>
                      <ArrowIcon className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </SpotlightCard>
          </ScrollReveal>
        ) : (
          <ScrollReveal stagger={0.08} className="grid gap-6 md:grid-cols-2">
            {projects.slice(0, 4).map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                locale={locale}
                labels={{
                  viewCaseStudy: tCommon("viewCaseStudy"),
                  liveDemo: tCommon("liveDemo"),
                  privateSystem: tCommon("privateSystem"),
                }}
              />
            ))}
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
