import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Badge } from "@/components/ui/badge";
import { SEED_EXPERIENCE } from "@/data/fallback";
import { Link } from "@/i18n/navigation";
import { getLocalizedField, type Locale } from "@/types/portfolio";

export async function ExperienceTimeline({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Engineering" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className="border-t border-nc-border/70 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-semibold tracking-wider text-nc-lavender uppercase">
              {t("experienceEyebrow")}
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              {t("experienceTitle")}
            </h2>
          </div>
          <p className="max-w-md text-sm text-nc-muted">
            {t("experienceSubtitle")}
          </p>
        </ScrollReveal>

        <ScrollReveal stagger={0.08} className="space-y-4">
          {SEED_EXPERIENCE.map((item) => {
            const highlights =
              locale === "ar" ? item.highlightsAr : item.highlightsEn;

            return (
              <div
                key={item.id}
                className="relative rounded-2xl border border-nc-border bg-nc-surface p-6 transition-colors hover:border-nc-violet/50"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-xl font-bold text-white">
                        {item.company}
                      </h3>
                      <Badge variant="outline">
                        {getLocalizedField(
                          locale,
                          item.employmentTypeAr,
                          item.employmentTypeEn
                        )}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm font-medium text-nc-lavender">
                      {getLocalizedField(locale, item.roleAr, item.roleEn)} •{" "}
                      {item.projectNames.join(" & ")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-lg border border-nc-border bg-nc-midnight px-3 py-1 font-mono text-xs text-nc-muted">
                      {getLocalizedField(locale, item.periodAr, item.periodEn)}
                    </span>
                    <Link
                      href={`/projects/${item.projectSlug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-white transition-colors hover:text-nc-lavender"
                    >
                      <span>{tCommon("viewCaseStudy")}</span>
                      <ArrowIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <ul className="mt-4 space-y-1.5 border-t border-nc-border/70 pt-4 text-sm text-nc-muted">
                  {highlights.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="text-nc-lavender">✦</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
