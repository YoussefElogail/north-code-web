import { Fragment } from "react";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SEED_PROCESS_STEPS } from "@/data/fallback";
import { getLocalizedField, type Locale } from "@/types/portfolio";

export async function ProcessSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Process" });

  return (
    <section id="process" className="scroll-mt-20 border-t border-nc-border/60 py-20 sm:py-24">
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

        {/* Desktop places connector lines with animated energy beams in the vertical center gap BETWEEN cards */}
        <ScrollReveal
          stagger={0.07}
          className="grid gap-6 sm:grid-cols-2 lg:flex lg:items-stretch lg:gap-0"
        >
          {SEED_PROCESS_STEPS.map((item, idx) => (
            <Fragment key={item.step}>
              <div className="group relative flex-1 rounded-2xl border border-nc-border bg-nc-surface/85 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-nc-violet/60 hover:shadow-[0_0_24px_rgba(124,58,237,0.22)]">
                <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-nc-violet/50 bg-nc-midnight font-mono text-sm font-bold text-nc-lavender shadow-[0_0_14px_rgba(139,92,246,0.25)] transition-all duration-300 group-hover:scale-110 group-hover:border-nc-lavender group-hover:shadow-[0_0_20px_rgba(167,139,250,0.45)]">
                  {item.step}
                </div>
                <h3 className="font-display text-lg font-semibold text-white">
                  {getLocalizedField(locale, item.titleAr, item.titleEn)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-nc-muted">
                  {getLocalizedField(locale, item.descriptionAr, item.descriptionEn)}
                </p>
              </div>

              {idx < SEED_PROCESS_STEPS.length - 1 ? (
                <div
                  aria-hidden="true"
                  className="hidden w-8 shrink-0 items-center justify-center lg:flex"
                >
                  <div className="relative h-[2px] w-full overflow-hidden bg-gradient-to-r from-nc-indigo/50 to-nc-violet/50">
                    <span
                      style={{ animationDelay: `${idx * 0.65}s` }}
                      className="nc-beam-packet absolute top-1/2 left-0 h-1.5 w-3 rounded-full bg-nc-lavender shadow-[0_0_10px_rgba(167,139,250,0.95)]"
                    />
                  </div>
                </div>
              ) : null}
            </Fragment>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
