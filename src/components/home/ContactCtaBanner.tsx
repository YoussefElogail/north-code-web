import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { WhatsAppIcon } from "@/components/icons/BrandIcons";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/utils";

export async function ContactCtaBanner({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "CtaBanner" });
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  const waHref = buildWhatsAppUrl(
    siteConfig.agency.whatsappDigits,
    locale === "ar"
      ? "أهلاً فريق North Code ✦ جاهز أبدأ مشروعي الرقمي معاكم."
      : "Hello North Code ✦ I'm ready to discuss my upcoming digital project."
  );

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-3xl border border-nc-violet/45 bg-nc-surface px-6 py-12 text-center shadow-[0_0_54px_rgba(124,58,237,0.22)] sm:px-12 sm:py-16">
            {/* Dual drifting aurora glow orbs */}
            <div
              aria-hidden="true"
              className="nc-aurora-a pointer-events-none absolute -top-24 left-1/3 h-72 w-96 -translate-x-1/2 rounded-full bg-nc-violet/30 blur-[95px]"
            />
            <div
              aria-hidden="true"
              className="nc-aurora-b pointer-events-none absolute -bottom-24 right-1/4 h-64 w-80 rounded-full bg-nc-indigo/25 blur-[95px]"
            />

            <div className="relative z-10 mx-auto max-w-2xl">
              <Badge className="mb-4 gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span>{t("eyebrow")}</span>
              </Badge>
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                {t("title")}
              </h2>
              <p className="mt-4 text-base text-nc-muted">{t("subtitle")}</p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link href="/contact">
                  <Button size="lg" className="nc-btn-shimmer gap-2">
                    <span>{t("primaryBtn")}</span>
                    <ArrowIcon className="h-4 w-4" />
                  </Button>
                </Link>
                <a href={waHref} target="_blank" rel="noopener noreferrer">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="gap-2 transition-transform duration-300 hover:scale-[1.03]"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-emerald-400" />
                    <span>{t("whatsappBtn")}</span>
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
