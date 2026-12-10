"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("Common");

  const nextLocale = locale === "ar" ? "en" : "ar";

  const handleToggle = () => {
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={locale === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border border-nc-border bg-nc-surface px-3.5 text-xs font-semibold text-white transition-colors hover:border-nc-lavender/60 hover:bg-nc-elevated cursor-pointer",
        className
      )}
    >
      <Globe className="h-3.5 w-3.5 text-nc-lavender" />
      <span>{t("switchLanguage")}</span>
    </button>
  );
}
