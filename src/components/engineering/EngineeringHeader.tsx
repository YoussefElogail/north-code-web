import { FileDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";

/**
 * Minimal top bar exclusively for the unlisted `/engineering` route
 * and `ENGINEERING`-scoped case studies, keeping personal identity separate from agency nav.
 */
export async function EngineeringHeader({
  locale,
  cvUrl = "/api/cv/download",
}: {
  locale: string;
  cvUrl?: string;
}) {
  const t = await getTranslations({ locale, namespace: "Engineering" });
  const downloadHref = cvUrl ? "/api/cv/download" : "/api/cv/download";

  return (
    <header className="sticky top-0 z-50 border-b border-nc-border bg-nc-midnight/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/engineering"
            className="font-mono text-xs font-semibold tracking-wider text-white sm:text-sm"
          >
            {t("topbarLabel")}
          </Link>
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t("openToRoles")}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <LanguageSwitcher />
          <a
            href={downloadHref}
            download="Youssef-El-Ogail-CV.pdf"
          >
            <Button size="sm" className="gap-1.5">
              <FileDown className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("downloadCv")}</span>
              <span className="sm:hidden">CV</span>
            </Button>
          </a>
        </div>
      </div>
    </header>
  );
}
