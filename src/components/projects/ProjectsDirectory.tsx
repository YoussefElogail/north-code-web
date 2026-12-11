"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { parseAsString, useQueryState } from "nuqs";
import { useTranslations } from "next-intl";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import {
  getLocalizedField,
  type CategoryDTO,
  type Locale,
  type ProjectDTO,
} from "@/types/portfolio";

interface ProjectsDirectoryProps {
  locale: Locale;
  projects: ProjectDTO[];
  categories: CategoryDTO[];
  /** Unique layoutId prefix so Agency /projects and /engineering don't collide */
  filterLayoutId?: string;
  showCompanyBadge?: boolean;
}

/**
 * URL-synced category filter directory powered by `nuqs` (?category=...).
 * Allows sending pre-filtered portfolio links directly to clients via WhatsApp.
 */
export function ProjectsDirectory({
  locale,
  projects,
  categories,
  filterLayoutId = "agencyFilterPill",
  showCompanyBadge = false,
}: ProjectsDirectoryProps) {
  const [activeCategory, setActiveCategory] = useQueryState(
    "category",
    parseAsString.withDefault("all").withOptions({ shallow: true })
  );

  const tPage = useTranslations("ProjectsPage");
  const tCommon = useTranslations("Common");
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  const filteredProjects = useMemo(() => {
    if (!activeCategory || activeCategory === "all") {
      return projects;
    }
    return projects.filter((p) => p.category.slug === activeCategory);
  }, [activeCategory, projects]);

  const filterTabs = useMemo(
    () => [
      {
        slug: "all",
        label: tPage("filterAll"),
        count: projects.length,
      },
      ...categories.map((cat) => ({
        slug: cat.slug,
        label: getLocalizedField(locale, cat.nameAr, cat.nameEn),
        count: cat.projectCount ?? 0,
      })),
    ],
    [categories, locale, projects.length, tPage]
  );

  return (
    <div>
      {/* URL-Synced Filter Bar */}
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div
          role="tablist"
          aria-label="Project categories"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-nc-border bg-nc-surface p-1.5"
        >
          {filterTabs.map((tab) => {
            const isSelected = activeCategory === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => void setActiveCategory(tab.slug)}
                className="relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm"
              >
                {isSelected ? (
                  <motion.span
                    layoutId={filterLayoutId}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl nc-gradient-bg shadow-[0_0_16px_rgba(99,102,241,0.35)]"
                  />
                ) : null}
                <span
                  className={`relative z-10 inline-flex items-center gap-1.5 ${
                    isSelected ? "text-white" : "text-nc-muted hover:text-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-nc-midnight text-nc-muted"
                    }`}
                  >
                    {tab.count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs font-medium text-nc-muted">
          {tPage("showingCount", { count: filteredProjects.length })}
        </p>
      </div>

      {/* Filtered Grid or Empty State */}
      {filteredProjects.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              locale={locale}
              showCompanyBadge={showCompanyBadge}
              showTechStack={showCompanyBadge}
              labels={{
                viewCaseStudy: tCommon("viewCaseStudy"),
                liveDemo: tCommon("liveDemo"),
                privateSystem: tCommon("privateSystem"),
              }}
            />
          ))}

          {/* Companion Custom Build Card when North Code agency directory has < 3 cards */}
          {!showCompanyBadge && filteredProjects.length < 3 ? (
            <SpotlightCard className="flex h-full flex-col">
              <div className="flex h-full flex-col justify-between p-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-nc-lavender uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    {tCommon("brandName")}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold text-white">
                    {tPage("bottomTitle")}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-nc-muted">
                    {tPage("bottomSubtitle")}
                  </p>
                </div>
                <div className="mt-8">
                  <Link href="/contact">
                    <Button className="w-full gap-2">
                      <span>{tPage("bottomCta")}</span>
                      <ArrowIcon className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </SpotlightCard>
          ) : null}
        </div>
      ) : (
        <SpotlightCard>
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="mb-3 text-2xl text-nc-lavender">✦</span>
            <h3 className="font-display text-xl font-semibold text-white">
              {tPage("emptyTitle")}
            </h3>
            <p className="mt-2 max-w-md text-sm text-nc-muted">
              {tPage("emptySubtitle")}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                variant="secondary"
                onClick={() => void setActiveCategory("all")}
              >
                {tPage("resetFilter")}
              </Button>
              <Link href="/contact">
                <Button className="gap-2">
                  <span>{tPage("bottomCta")}</span>
                  <ArrowIcon className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </SpotlightCard>
      )}
    </div>
  );
}
