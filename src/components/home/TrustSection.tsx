import { Gauge, Languages, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { TestimonialsCarousel } from "@/components/home/TestimonialsCarousel";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import type { Locale, TestimonialDTO } from "@/types/portfolio";

interface TrustSectionProps {
  locale: Locale;
  testimonials: TestimonialDTO[];
}

/**
 * Displays North Code's 3 core commercial trust pillars followed by a
 * smooth horizontal moving carousel of verified client testimonials when present.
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

        <ScrollReveal stagger={0.08} className="grid gap-6 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <SpotlightCard key={pillar.title}>
                <div className="p-6 sm:p-7">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-nc-border bg-nc-midnight text-nc-lavender transition-all duration-300 group-hover:scale-110 group-hover:border-nc-violet/60 group-hover:shadow-[0_0_16px_rgba(139,92,246,0.35)]">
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

        {testimonials.length > 0 ? (
          <div className="mt-16">
            <ScrollReveal className="mb-8 max-w-2xl">
              <span className="text-xs font-semibold tracking-[0.14em] text-nc-lavender uppercase">
                {t("testimonialsEyebrow")}
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                {t("testimonialsTitle")}
              </h3>
            </ScrollReveal>

            <TestimonialsCarousel locale={locale} testimonials={testimonials} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
