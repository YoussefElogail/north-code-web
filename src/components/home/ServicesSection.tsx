import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Cpu,
  Globe,
  ShoppingBag,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { SEED_SERVICES } from "@/data/fallback";
import { Link } from "@/i18n/navigation";
import { getLocalizedField, type Locale } from "@/types/portfolio";

const SERVICE_ICONS = {
  "svc-ecommerce": ShoppingBag,
  "svc-saas": Cpu,
  "svc-erp": Building2,
  "svc-corporate": Globe,
} as const;

const SERVICE_TYPE_PARAM: Record<string, string> = {
  "svc-ecommerce": "ecommerce",
  "svc-saas": "saas-erp",
  "svc-erp": "saas-erp",
  "svc-corporate": "corporate",
};

export async function ServicesSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Services" });
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section id="services" className="scroll-mt-20 py-20 sm:py-24">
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

        <ScrollReveal stagger={0.08} className="grid gap-6 md:grid-cols-2">
          {SEED_SERVICES.map((service) => {
            const Icon =
              SERVICE_ICONS[service.id as keyof typeof SERVICE_ICONS] ?? Globe;
            const title = getLocalizedField(locale, service.titleAr, service.titleEn);
            const description = getLocalizedField(
              locale,
              service.descriptionAr,
              service.descriptionEn
            );
            const deliverables =
              locale === "ar" ? service.deliverablesAr : service.deliverablesEn;
            const contactType = SERVICE_TYPE_PARAM[service.id] ?? "corporate";

            return (
              <SpotlightCard key={service.id}>
                <div className="flex h-full flex-col p-6 sm:p-8">
                  <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-nc-border bg-nc-midnight text-nc-lavender transition-all duration-300 group-hover:scale-110 group-hover:border-nc-violet/60 group-hover:shadow-[0_0_18px_rgba(139,92,246,0.35)]">
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="font-display text-xl font-semibold text-white">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-nc-muted">
                    {description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-nc-border/70 pt-4 text-xs text-nc-muted">
                    {deliverables.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="text-nc-lavender">✦</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-2">
                    <Link
                      href={`/contact?type=${contactType}`}
                      className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-nc-lavender"
                    >
                      <span>{t("discussService")}</span>
                      <ArrowIcon
                        className={`h-4 w-4 transition-transform duration-300 ${
                          locale === "ar"
                            ? "group-hover/link:-translate-x-1"
                            : "group-hover/link:translate-x-1"
                        }`}
                      />
                    </Link>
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
