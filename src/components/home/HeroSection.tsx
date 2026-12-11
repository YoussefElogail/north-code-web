import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export async function HeroSection({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "Hero" });
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className="relative overflow-hidden bg-nc-midnight bg-nc-grid">
      {/* Ambient radial violet aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full opacity-30 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.55) 0%, rgba(99,102,241,0.22) 50%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Copy & CTAs — rendered immediately with no initial opacity:0 for instant LCP */}
        <div className="lg:col-span-7">
          <Badge className="mb-5">{t("eyebrow")}</Badge>

          <h1 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
            {t("title")}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-nc-muted sm:text-lg">
            {t("subtitle")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/contact">
              <Button size="lg" className="gap-2">
                <span>{t("primaryCta")}</span>
                <ArrowIcon className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/projects">
              <Button variant="secondary" size="lg">
                {t("secondaryCta")}
              </Button>
            </Link>
          </div>
        </div>

        {/* Dark glass telemetry showcase matching Stitch reference */}
        <div className="lg:col-span-5">
          <div className="relative rounded-2xl border border-nc-border bg-nc-surface/95 p-5 shadow-[0_0_40px_rgba(124,58,237,0.18)]">
            <div className="mb-4 flex items-center justify-between border-b border-nc-border pb-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
              </div>
              <span className="font-mono text-[11px] tracking-wider text-nc-muted">
                {t("windowTitle")}
              </span>
            </div>

            {/* Minimal SVG architectural growth curve */}
            <div className="rounded-xl border border-nc-border bg-nc-midnight p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-nc-lavender">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t("windowSubtitle")}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  ● {t("growthBadge")}
                </span>
              </div>

              <svg
                viewBox="0 0 420 130"
                className="h-28 w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="ncHeroArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="ncHeroLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6366F1" />
                    <stop offset="100%" stopColor="#A78BFA" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 105 C65 95, 105 70, 165 76 C220 82, 265 40, 325 32 C365 27, 395 16, 420 12 L420 130 L0 130 Z"
                  fill="url(#ncHeroArea)"
                />
                <path
                  d="M0 105 C65 95, 105 70, 165 76 C220 82, 265 40, 325 32 C365 27, 395 16, 420 12"
                  fill="none"
                  stroke="url(#ncHeroLine)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="325" cy="32" r="4.5" fill="#FFFFFF" />
                <circle cx="420" cy="12" r="4.5" fill="#A78BFA" />
              </svg>
            </div>

            {/* 3 Business Value KPI sub-tiles */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-nc-border bg-nc-midnight p-3">
                <p className="text-[10px] font-medium tracking-wider text-nc-muted uppercase">
                  {t("uptimeLabel")}
                </p>
                <p className="mt-1 font-display text-base font-bold text-white sm:text-lg">
                  {t("uptimeValue")}
                </p>
              </div>
              <div className="rounded-xl border border-nc-border bg-nc-midnight p-3">
                <p className="text-[10px] font-medium tracking-wider text-nc-muted uppercase">
                  {t("latencyLabel")}
                </p>
                <p className="mt-1 font-display text-base font-bold text-nc-lavender sm:text-lg">
                  {t("latencyValue")}
                </p>
              </div>
              <div className="rounded-xl border border-nc-border border-t-nc-violet bg-nc-midnight p-3">
                <p className="text-[10px] font-medium tracking-wider text-nc-muted uppercase">
                  {t("lighthouseLabel")}
                </p>
                <p className="mt-1 font-display text-base font-bold text-white sm:text-lg">
                  {t("lighthouseValue")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
