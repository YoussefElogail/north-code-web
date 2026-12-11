import { getTranslations } from "next-intl/server";
import { CountUpMetric } from "@/components/motion/CountUpMetric";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

export async function MetricsBar({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "Metrics" });

  const metrics = [
    { value: t("usersValue"), label: t("usersLabel") },
    { value: t("experienceValue"), label: t("experienceLabel") },
    { value: t("lighthouseValue"), label: t("lighthouseLabel") },
    { value: t("deliveryValue"), label: t("deliveryLabel") },
  ];

  return (
    <section
      aria-label="Impact Metrics"
      className="relative overflow-hidden border-y border-nc-border bg-nc-surface/75"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-nc-indigo/[0.06] via-nc-violet/[0.08] to-nc-indigo/[0.06]"
      />
      <ScrollReveal
        stagger={0.07}
        y={14}
        className="relative mx-auto grid max-w-7xl grid-cols-2 divide-y divide-nc-border sm:divide-y-0 sm:divide-x sm:rtl:divide-x-reverse lg:grid-cols-4"
      >
        {metrics.map((item) => (
          <div
            key={item.label}
            className="group relative px-6 py-7 transition-colors duration-300 hover:bg-nc-elevated/35 sm:px-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-nc-violet to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="font-display text-2xl font-bold tracking-tight text-white transition-colors duration-300 group-hover:text-nc-lavender sm:text-3xl">
              <CountUpMetric value={item.value} />
            </div>
            <p className="mt-1.5 text-xs font-medium text-nc-muted sm:text-sm">
              {item.label}
            </p>
          </div>
        ))}
      </ScrollReveal>
    </section>
  );
}
