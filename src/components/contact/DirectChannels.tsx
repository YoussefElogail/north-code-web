import { ArrowUpRight, Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  FacebookIcon,
  InstagramIcon,
  MessengerIcon,
  WhatsAppIcon,
} from "@/components/icons/BrandIcons";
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
    {
      name: "WhatsApp",
      href: waHref,
      icon: WhatsAppIcon,
      colorClass: "text-emerald-400 hover:border-emerald-400/60",
    },
    {
      name: "Messenger",
      href: siteConfig.agency.socials.messenger,
      icon: MessengerIcon,
      colorClass: "text-sky-400 hover:border-sky-400/60",
    },
    {
      name: "Instagram",
      href: siteConfig.agency.socials.instagram,
      icon: InstagramIcon,
      colorClass: "text-pink-400 hover:border-pink-400/60",
    },
    {
      name: "Facebook",
      href: siteConfig.agency.socials.facebook,
      icon: FacebookIcon,
      colorClass: "text-blue-400 hover:border-blue-400/60",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Instant Business WhatsApp Card */}
      <SpotlightCard highlighted>
        <div className="p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wider text-nc-lavender uppercase">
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
              <WhatsAppIcon className="h-4 w-4 text-emerald-200" />
              <span>{tCommon("whatsappChat")}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </a>
        </div>
      </SpotlightCard>

      {/* Direct Business Email & Official Social Channels */}
      <SpotlightCard>
        <div className="p-6">
          <span className="text-xs font-semibold tracking-wider text-nc-lavender uppercase">
            {t("emailSocialTitle")}
          </span>

          <a
            href={`mailto:${siteConfig.agency.email}`}
            className="mt-3 flex items-center gap-2.5 text-sm font-medium text-white transition-colors hover:text-nc-lavender"
          >
            <Mail className="h-4 w-4 shrink-0 text-nc-lavender" />
            <span dir="ltr" className="truncate">
              {siteConfig.agency.email}
            </span>
          </a>

          <div className="mt-4 grid grid-cols-4 gap-2.5 border-t border-nc-border pt-4">
            {socials.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.name}
                  title={item.name}
                  className={`flex h-11 flex-col items-center justify-center rounded-xl border border-nc-border bg-nc-midnight transition-colors ${item.colorClass}`}
                >
                  <Icon className="h-5 w-5" />
                </a>
              );
            })}
          </div>
        </div>
      </SpotlightCard>

      {/* How We Start Trust Card */}
      <SpotlightCard>
        <div className="p-6">
          <span className="text-xs font-semibold tracking-wider text-nc-lavender uppercase">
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
