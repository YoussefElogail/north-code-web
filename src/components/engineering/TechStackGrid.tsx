import { Database, Gauge, Layers, Network } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import {
  getLocalizedField,
  type Locale,
  type TechCategoryDTO,
} from "@/types/portfolio";

const LAYER_ICONS = [Layers, Network, Database, Gauge];

export async function TechStackGrid({
  locale,
  techCategories,
}: {
  locale: Locale;
  techCategories: TechCategoryDTO[];
}) {
  const t = await getTranslations({ locale, namespace: "Engineering" });

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-semibold tracking-wider text-nc-lavender uppercase">
              {t("techStackEyebrow")}
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              {t("techStackTitle")}
            </h2>
          </div>
          <p className="max-w-md text-sm text-nc-muted">{t("techStackSubtitle")}</p>
        </ScrollReveal>

        <ScrollReveal stagger={0.08} className="grid gap-6 md:grid-cols-2">
          {techCategories.map((category, index) => {
            const Icon = LAYER_ICONS[index % LAYER_ICONS.length] ?? Layers;
            return (
              <SpotlightCard key={category.id}>
                <div className="p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-white">
                      {getLocalizedField(locale, category.nameAr, category.nameEn)}
                    </h3>
                    <Icon className="h-5 w-5 text-nc-lavender" />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {category.technologies.map((tech) => (
                      <span
                        key={tech.id}
                        className="inline-flex items-center gap-2 rounded-lg border border-nc-border bg-nc-midnight px-3 py-1.5 text-xs font-medium text-white/90"
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            tech.isHighlighted ? "bg-nc-lavender" : "bg-nc-muted"
                          }`}
                        />
                        <span>{tech.name}</span>
                      </span>
                    ))}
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
