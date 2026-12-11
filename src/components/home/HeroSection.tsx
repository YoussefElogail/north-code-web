import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  HeroAmbientBackdrop,
  HeroShowcaseCard,
} from "@/components/home/HeroMotionVisual";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export async function HeroSection({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "Hero" });
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;
  const arrowHoverClass =
    locale === "ar"
      ? "transition-transform duration-300 group-hover:-translate-x-1"
      : "transition-transform duration-300 group-hover:translate-x-1";

  return (
    <section className="relative overflow-hidden bg-nc-midnight bg-nc-grid">
      {/* Animated multi-layer indigo/violet aurora + twinkling North Stars */}
      <HeroAmbientBackdrop />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Copy & CTAs — rendered immediately with no initial opacity:0 for instant LCP */}
        <div className="lg:col-span-7">
          <Badge className="mb-5 gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-nc-lavender opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-nc-lavender" />
            </span>
            <span>{t("eyebrow")}</span>
          </Badge>

          <h1 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
            {t("title")}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-nc-muted sm:text-lg">
            {t("subtitle")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/contact" className="group">
              <Button size="lg" className="nc-btn-shimmer gap-2">
                <span>{t("primaryCta")}</span>
                <ArrowIcon className={`h-4 w-4 ${arrowHoverClass}`} />
              </Button>
            </Link>
            <Link href="/projects">
              <Button
                variant="secondary"
                size="lg"
                className="transition-transform duration-300 hover:-translate-y-0.5"
              >
                {t("secondaryCta")}
              </Button>
            </Link>
          </div>
        </div>

        {/* Interactive animated showcase card (zero heavy GIF overhead) */}
        <div className="lg:col-span-5">
          <HeroShowcaseCard
            locale={locale}
            windowTitle={t("windowTitle")}
            windowSubtitle={t("windowSubtitle")}
            growthBadge={t("growthBadge")}
            uptimeLabel={t("uptimeLabel")}
            uptimeValue={t("uptimeValue")}
            latencyLabel={t("latencyLabel")}
            latencyValue={t("latencyValue")}
            lighthouseLabel={t("lighthouseLabel")}
            lighthouseValue={t("lighthouseValue")}
          />
        </div>
      </div>
    </section>
  );
}
