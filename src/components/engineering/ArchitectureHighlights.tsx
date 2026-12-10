import { Cpu, Shield, Zap } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { Badge } from "@/components/ui/badge";
import { SEED_ARCHITECTURE_HIGHLIGHTS } from "@/data/fallback";
import { getLocalizedField, type Locale } from "@/types/portfolio";

const ARCH_ICONS = [Cpu, Shield, Zap];

export async function ArchitectureHighlights({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Engineering" });

  return (
    <section className="border-t border-nc-border/70 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-semibold tracking-wider text-nc-lavender uppercase">
              {t("architectureEyebrow")}
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              {t("architectureTitle")}
            </h2>
          </div>
          <p className="max-w-md text-sm text-nc-muted">
            {t("architectureSubtitle")}
          </p>
        </ScrollReveal>

        <ScrollReveal stagger={0.08} className="grid gap-6 lg:grid-cols-3">
          {SEED_ARCHITECTURE_HIGHLIGHTS.map((item, idx) => {
            const Icon = ARCH_ICONS[idx % ARCH_ICONS.length] ?? Cpu;
            return (
              <SpotlightCard key={item.id} highlighted={idx === 0}>
                <div className="flex h-full flex-col justify-between p-6">
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <Badge>{item.eyebrow}</Badge>
                      <Icon className="h-4 w-4 shrink-0 text-nc-lavender" />
                    </div>

                    <h3 className="font-display text-lg font-bold text-white">
                      {getLocalizedField(locale, item.titleAr, item.titleEn)}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-nc-muted">
                      {getLocalizedField(locale, item.summaryAr, item.summaryEn)}
                    </p>
                  </div>

                  <div>
                    {/* Mini KPI strip */}
                    <div className="mt-6 grid grid-cols-3 gap-2 border-t border-nc-border pt-4">
                      {item.metrics.map((metric) => (
                        <div key={metric.labelEn}>
                          <p className="font-display text-lg font-bold text-white">
                            {metric.value}
                          </p>
                          <p className="text-[11px] text-nc-muted">
                            {getLocalizedField(
                              locale,
                              metric.labelAr,
                              metric.labelEn
                            )}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.patterns.map((pattern) => (
                        <span
                          key={pattern}
                          className="rounded-md border border-nc-border bg-nc-midnight px-2 py-0.5 font-mono text-[10px] text-nc-lavender"
                        >
                          {pattern}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
