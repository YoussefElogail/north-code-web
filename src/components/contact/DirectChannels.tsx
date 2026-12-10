import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/utils";
import type { Locale } from "@/types/portfolio";

export async function DirectChannels({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "ContactPage" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });

  const waHref = buildWhatsAppUrl(
    siteConfig.agency.whatsappDigits,
    locale === "ar"
      ? "أهلاً فريق North Code ✦ أرغب في مناقشة تفاصيل مشروعي القادم."
      : "Hello North Code ✦ I'd like to discuss my upcoming project."
  );

  const socials = [
    { label: "FB", name: "Facebook", href: siteConfig.agency.socials.facebook },
    { label: "IG", name: "Instagram", href: siteConfig.agency.socials.instagram },
    { label: "IN", name: "LinkedIn", href: siteConfig.agency.socials.linkedin },
    { label: "GH", name: "GitHub", href: siteConfig.agency.socials.github },
  ];

  return (
    <div className="space-y-5">
      {/* Instant Business WhatsApp Card */}
      <SpotlightCard highlighted>
        <div className="p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold tracking-wider text-nc-lavender uppercase">
              {t("whatsappTitle")}
            </span>
            <Badge variant="emerald">● {t("whatsappBadge")}</Badge>
          </div>

          <p dir="ltr" className="font-display text-2xl font-bold text-white">
            {siteConfig.agency.whatsappDisplay}
          </p>
          <p className="mt-1.5 text-sm text-nc-muted">{t("whatsappDesc")}</p>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 block"
          >
            <Button className="w-full gap-2">
              <MessageCircle className="h-4 w-4" />
              <span>{tCommon("whatsappChat")}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </a>
        </div>
      </SpotlightCard>

      {/* Direct Business Email & Socials */}
      <SpotlightCard>
        <div className="p-6">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-nc-lavender uppercase">
            {t("emailSocialTitle")}
          </span>

          <a
            href={`mailto:${siteConfig.agency.email}`}
            className="mt-3 flex items-center gap-2.5 text-sm font-medium text-white transition-colors hover:text-nc-lavender"
          >
            <Mail className="h-4 w-4 shrink-0 text-nc-lavender" />
            <span dir="ltr">{siteConfig.agency.email}</span>
          </a>

          <div className="mt-4 grid grid-cols-4 gap-2 border-t border-nc-border pt-4">
            {socials.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.name}
                className="flex h-10 items-center justify-center rounded-lg border border-nc-border bg-nc-midnight font-mono text-xs font-semibold text-nc-muted transition-colors hover:border-nc-lavender/50 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </SpotlightCard>

      {/* How We Start Trust Card */}
      <SpotlightCard>
        <div className="p-6">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-nc-lavender uppercase">
            {t("howWeStartTitle")}
          </span>

          <ul className="mt-4 space-y-3 text-sm text-nc-muted">
            <li className="flex items-start gap-2.5">
              <span className="text-nc-lavender">✦</span>
              <span>{t("howWeStart1")}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-nc-lavender">✦</span>
              <span>{t("howWeStart2")}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-nc-lavender">✦</span>
              <span>{t("howWeStart3")}</span>
            </li>
          </ul>
        </div>
      </SpotlightCard>
    </div>
  );
}
