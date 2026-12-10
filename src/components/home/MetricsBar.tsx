import { getTranslations } from "next-intl/server";
import { CountUpMetric } from "@/components/motion/CountUpMetric";

export async function MetricsBar({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "Metrics" });

  const metrics = [
    { value: t("usersValue"), label: t("usersLabel") },
    { value: t("experienceValue"), label: t("experienceLabel") },
    { value: t("lighthouseValue"), label: t("lighthouseLabel") },
    { value: t("deliveryValue"), label: t("deliveryLabel") },
  ];

  return (
    <section aria-label="Impact Metrics" className="border-y border-nc-border bg-nc-surface/70">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-nc-border sm:divide-y-0 sm:divide-x sm:rtl:divide-x-reverse lg:grid-cols-4">
        {metrics.map((item) => (
          <div key={item.label} className="px-6 py-7 sm:px-8">
            <div className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              <CountUpMetric value={item.value} />
            </div>
            <p className="mt-1.5 text-xs font-medium text-nc-muted sm:text-sm">
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
