import { FileDown, Mail, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/utils";
import type { Locale } from "@/types/portfolio";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

export async function EngineeringHero({
  locale,
  cvUrl = "/api/cv/download",
}: {
  locale: Locale;
  cvUrl?: string;
}) {
  const t = await getTranslations({ locale, namespace: "Engineering" });
  const downloadHref = cvUrl ? "/api/cv/download" : "/api/cv/download";

  const fullName =
    locale === "ar"
      ? siteConfig.personal.fullNameAr
      : siteConfig.personal.fullNameEn;

  const personalWaHref = buildWhatsAppUrl(
    siteConfig.personal.whatsappDigits,
    locale === "ar"
      ? "مرحباً يوسف، أتواصل معك بخصوص فرصة هندسية / تعاون تقني."
      : "Hi Youssef, reaching out regarding an engineering opportunity."
  );

  return (
    <section className="relative overflow-hidden border-b border-nc-border bg-nc-midnight bg-nc-grid py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[640px] -translate-x-1/2 rounded-full bg-nc-indigo/20 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Badge className="mb-4">{t("badge")}</Badge>

        <h1 className="font-display text-3xl font-bold tracking-tight text-white uppercase sm:text-5xl">
          {fullName}
        </h1>
        <p className="mt-2.5 text-base font-medium text-nc-lavender sm:text-lg">
          {t("heroRole")}
        </p>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-nc-muted sm:text-base">
          {t("heroSummary")}
        </p>

        {/* Recruiter Quick Actions — strictly Personal channels */}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href={downloadHref}
            download="Youssef-El-Ogail-CV.pdf"
          >
            <Button className="gap-2">
              <FileDown className="h-4 w-4" />
              <span>{t("downloadCv")}</span>
            </Button>
          </a>

          <a
            href={siteConfig.personal.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="secondary" className="gap-2">
              <GitHubIcon className="h-4 w-4" />
              <span>{t("githubProfile")}</span>
            </Button>
          </a>

          <a
            href={siteConfig.personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="secondary" className="gap-2">
              <LinkedInIcon className="h-4 w-4" />
              <span>{t("linkedinProfile")}</span>
            </Button>
          </a>

          <a href={`mailto:${siteConfig.personal.email}`}>
            <Button variant="outline" className="gap-2">
              <Mail className="h-4 w-4 text-nc-lavender" />
              <span dir="ltr">{siteConfig.personal.email}</span>
            </Button>
          </a>

          <a href={personalWaHref} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="gap-2">
              <Phone className="h-4 w-4 text-emerald-400" />
              <span dir="ltr">{siteConfig.personal.phoneDisplay}</span>
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
}
