import Image from "next/image";
import { ArrowLeft, ArrowRight, ExternalLink, Lock } from "lucide-react";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { getLocalizedField, type Locale, type ProjectDTO } from "@/types/portfolio";

interface ProjectCardProps {
  project: ProjectDTO;
  locale: Locale;
  /** Show employer organization badge (enabled on /engineering, omitted on agency showcase) */
  showCompanyBadge?: boolean;
  /** Show technical stack pills (enabled on /engineering ONLY; hidden for business clients) */
  showTechStack?: boolean;
  labels: {
    viewCaseStudy: string;
    liveDemo: string;
    privateSystem: string;
  };
}

export function ProjectCard({
  project,
  locale,
  showCompanyBadge = false,
  showTechStack = false,
  labels,
}: ProjectCardProps) {
  const title = getLocalizedField(locale, project.titleAr, project.titleEn);
  const summary = getLocalizedField(locale, project.summaryAr, project.summaryEn);
  const categoryName = getLocalizedField(
    locale,
    project.category.nameAr,
    project.category.nameEn
  );
  const metricText = getLocalizedField(
    locale,
    project.metricsAr,
    project.metricsEn
  );
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <SpotlightCard className="flex h-full flex-col">
      <div className="flex h-full flex-col p-5 sm:p-6">
        {/* Framed 16:10 visual preview */}
        <Link
          href={`/projects/${project.slug}`}
          className="relative mb-5 block aspect-[16/10] w-full overflow-hidden rounded-xl border border-nc-border bg-nc-midnight"
        >
          <Image
            src={project.thumbnail}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Category + Impact Metric row */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{categoryName}</Badge>
            {showCompanyBadge && project.companyName ? (
              <Badge>{project.companyName}</Badge>
            ) : null}
          </div>
          {metricText ? <Badge>{metricText}</Badge> : null}
        </div>

        {/* Title & 2-line executive summary */}
        <Link href={`/projects/${project.slug}`} className="group/title">
          <h3 className="font-display text-xl font-semibold text-white transition-colors group-hover/title:text-nc-lavender">
            {title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-nc-muted">
          {summary}
        </p>

        {/* Real tech stack tags — shown on /engineering only */}
        {showTechStack && project.technologies.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech.id}
                className="rounded-md border border-nc-border bg-nc-midnight px-2.5 py-1 text-[11px] font-medium text-nc-muted"
              >
                {tech.name}
              </span>
            ))}
          </div>
        ) : null}

        {/* Footer action bar */}
        <div className="mt-auto flex items-center justify-between border-t border-nc-border/80 pt-4 mt-5">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-nc-lavender"
          >
            <span>{labels.viewCaseStudy}</span>
            <ArrowIcon className="h-4 w-4" />
          </Link>

          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-nc-border bg-nc-midnight px-3 py-1.5 text-xs font-medium text-nc-muted transition-colors hover:border-nc-lavender/50 hover:text-white"
            >
              <span>{labels.liveDemo}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-nc-border bg-nc-midnight px-3 py-1.5 text-xs font-medium text-nc-muted">
              <Lock className="h-3.5 w-3.5 text-nc-lavender" />
              <span>{labels.privateSystem}</span>
            </span>
          )}
        </div>
      </div>
    </SpotlightCard>
  );
}
