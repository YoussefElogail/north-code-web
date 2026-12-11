import { Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  FacebookIcon,
  InstagramIcon,
  MessengerIcon,
  WhatsAppIcon,
} from "@/components/icons/BrandIcons";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/utils";

export async function Footer({ locale }: { locale: string }) {
  const tNav = await getTranslations({ locale, namespace: "Nav" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });
  const tFooter = await getTranslations({ locale, namespace: "Footer" });

  const waHref = buildWhatsAppUrl(
    siteConfig.agency.whatsappDigits,
    locale === "ar"
      ? "أهلاً فريق North Code ✦ حابب أستفسر عن مشروع جديد."
      : "Hello North Code ✦ I'd like to discuss a new project."
  );

  return (
    <footer className="border-t border-nc-border bg-nc-midnight">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/">
            <BrandLogo size="sm" />
          </Link>
          <Badge variant="outline">{tCommon("marketBadge")}</Badge>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-xs font-medium text-nc-muted">
          <Link href="/#services" className="transition-colors hover:text-white">
            {tNav("services")}
          </Link>
          <Link href="/projects" className="transition-colors hover:text-white">
            {tNav("work")}
          </Link>
          <Link href="/#process" className="transition-colors hover:text-white">
            {tNav("process")}
          </Link>
          <Link href="/contact" className="transition-colors hover:text-white">
            {tNav("contact")}
          </Link>
        </nav>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-nc-border bg-nc-surface text-emerald-400 transition-colors hover:border-emerald-400/50"
          >
            <WhatsAppIcon className="h-4 w-4" />
          </a>
          <a
            href={siteConfig.agency.socials.messenger}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Messenger"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-nc-border bg-nc-surface text-sky-400 transition-colors hover:border-sky-400/50"
          >
            <MessengerIcon className="h-4 w-4" />
          </a>
          <a
            href={siteConfig.agency.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-nc-border bg-nc-surface text-pink-400 transition-colors hover:border-pink-400/50"
          >
            <InstagramIcon className="h-4 w-4" />
          </a>
          <a
            href={siteConfig.agency.socials.facebook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-nc-border bg-nc-surface text-blue-400 transition-colors hover:border-blue-400/50"
          >
            <FacebookIcon className="h-4 w-4" />
          </a>
          <a
            href={`mailto:${siteConfig.agency.email}`}
            aria-label="Email North Code"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-nc-border bg-nc-surface text-nc-lavender transition-colors hover:border-nc-violet/60"
          >
            <Mail className="h-4 w-4" />
          </a>
          <p className="ms-2 text-xs text-nc-muted">{tFooter("rights")}</p>
        </div>
      </div>
    </footer>
  );
}
