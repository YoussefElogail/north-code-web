import { Gauge, Languages, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { getLocalizedField, type Locale, type TestimonialDTO } from "@/types/portfolio";

interface TrustSectionProps {
  locale: Locale;
  testimonials: TestimonialDTO[];
}

/**
 * Displays verified client testimonials from PostgreSQL when present.
 * When no testimonials are visible yet, falls back cleanly to North Code's
 * 3 engineering & commercial pillars (never displaying fabricated quotes).
 */
export async function TrustSection({
  locale,
  testimonials,
}: TrustSectionProps) {
  const t = await getTranslations({ locale, namespace: "Trust" });

  const pillars = [
    {
      icon: Gauge,
      title: t("pillars.speedTitle"),
      desc: t("pillars.speedDesc"),
    },
    {
      icon: Languages,
      title: t("pillars.bilingualTitle"),
      desc: t("pillars.bilingualDesc"),
    },
    {
      icon: ShieldCheck,
      title: t("pillars.ownershipTitle"),
      desc: t("pillars.ownershipDesc"),
    },
  ];

  return (
    <section className="border-t border-nc-border/60 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mb-12 max-w-2xl">
          <span className="text-xs font-semibold tracking-[0.14em] text-nc-lavender uppercase">
            {t("eyebrow")}
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 text-base text-nc-muted">{t("subtitle")}</p>
        </ScrollReveal>

        {testimonials.length > 0 ? (
          <ScrollReveal stagger={0.08} className="grid gap-6 md:grid-cols-3">
            {testimonials.slice(0, 3).map((item) => (
              <SpotlightCard key={item.id}>
                <div className="flex h-full flex-col justify-between p-6">
                  <div>
                    <span className="text-lg text-nc-lavender">✦</span>
                    <p className="mt-3 text-sm leading-relaxed text-white/90">
                      &ldquo;
                      {getLocalizedField(locale, item.contentAr, item.contentEn)}
                      &rdquo;
                    </p>
                  </div>
                  <div className="mt-6 border-t border-nc-border/70 pt-4">
                    <p className="font-semibold text-white">{item.clientName}</p>
                    <p className="text-xs text-nc-muted">
                      {getLocalizedField(locale, item.roleAr, item.roleEn)}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </ScrollReveal>
        ) : (
          <ScrollReveal stagger={0.08} className="grid gap-6 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <SpotlightCard key={pillar.title}>
                  <div className="p-6 sm:p-7">
                    <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-nc-border bg-nc-midnight text-nc-lavender">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-nc-muted">
                      {pillar.desc}
                    </p>
                  </div>
                </SpotlightCard>
              );
            })}
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
