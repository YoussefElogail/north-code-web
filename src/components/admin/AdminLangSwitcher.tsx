"use client";

import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import {
  ADMIN_DICT,
  ADMIN_LOCALE_COOKIE,
  type AdminLocale,
} from "@/lib/admin-i18n";
import { cn } from "@/lib/utils";

export function AdminLangSwitcher({
  locale,
  className,
}: {
  locale: AdminLocale;
  className?: string;
}) {
  const router = useRouter();
  const nextLocale: AdminLocale = locale === "ar" ? "en" : "ar";

  const handleToggle = () => {
    document.cookie = `${ADMIN_LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={locale === "ar" ? "Switch admin to English" : "تحويل لوحة التحكم للعربية"}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full border border-nc-border bg-nc-midnight px-3 text-xs font-semibold text-white transition-colors hover:border-nc-lavender/60 hover:bg-nc-elevated cursor-pointer",
        className
      )}
    >
      <Globe className="h-3.5 w-3.5 text-nc-lavender" />
      <span>{ADMIN_DICT[locale].switchLang}</span>
    </button>
  );
}
