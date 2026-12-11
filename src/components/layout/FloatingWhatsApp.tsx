"use client";

import { useLocale, useTranslations } from "next-intl";
import { WhatsAppIcon } from "@/components/icons/BrandIcons";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

/**
 * Agency-scoped floating WhatsApp quick-chat button.
 * Rendered on North Code client routes only (omitted on /engineering).
 */
export function FloatingWhatsApp() {
  const locale = useLocale();
  const t = useTranslations("Common");

  const href = buildWhatsAppUrl(
    siteConfig.agency.whatsappDigits,
    locale === "ar"
      ? "أهلاً فريق North Code ✦ عندي استفسار بخصوص مشروع رقمي."
      : "Hello North Code ✦ I have an inquiry regarding a digital project."
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsappChat")}
      className={cn(
        "fixed bottom-5 z-40 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-nc-surface/95 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-[0_0_24px_rgba(16,185,129,0.35)]",
        locale === "ar" ? "left-5" : "right-5"
      )}
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
      </span>
      <WhatsAppIcon className="h-4 w-4 text-emerald-400" />
      <span className="hidden sm:inline">{t("whatsappChat")}</span>
    </a>
  );
}
