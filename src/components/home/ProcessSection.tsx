import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SEED_PROCESS_STEPS } from "@/data/fallback";
import { getLocalizedField, type Locale } from "@/types/portfolio";

export async function ProcessSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Process" });

  return (
    <section id="process" className="border-t border-nc-border/60 py-20 sm:py-24">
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

        <div className="relative">
          {/* Connecting gradient line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-8 left-8 hidden h-px bg-gradient-to-r from-nc-indigo/50 via-nc-violet/70 to-nc-border lg:block"
          />

          <ScrollReveal
            stagger={0.08}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {SEED_PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-nc-border bg-nc-surface/80 p-6"
              >
                <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-nc-violet/50 bg-nc-midnight font-mono text-sm font-bold text-nc-lavender shadow-[0_0_14px_rgba(139,92,246,0.25)]">
                  {item.step}
                </div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {getLocalizedField(locale, item.titleAr, item.titleEn)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-nc-muted">
                  {getLocalizedField(locale, item.descriptionAr, item.descriptionEn)}
                </p>
              </div>
            ))}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
