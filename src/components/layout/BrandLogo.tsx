import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: "sm" | "md";
  showTagline?: boolean;
  tagline?: string;
  className?: string;
}

export function BrandLogo({
  size = "md",
  showTagline = false,
  tagline,
  className,
}: BrandLogoProps) {
  const dimension = size === "sm" ? 32 : 38;

  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="nc-logo-pulse-frame shrink-0">
        <span className="block overflow-hidden rounded-[10px] bg-nc-midnight">
          <Image
            src={siteConfig.brand.avatarBadge}
            alt={siteConfig.brand.nameEn}
            width={dimension}
            height={dimension}
            className="block transition-transform duration-300 group-hover:scale-105"
            priority
          />
        </span>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-sm font-bold tracking-[0.12em] text-white uppercase transition-colors duration-300 group-hover:text-nc-lavender sm:text-base">
          NORTH CODE
        </span>
        {showTagline && tagline ? (
          <span className="mt-1 text-[11px] font-medium text-nc-lavender">
            {tagline}
          </span>
        ) : null}
      </span>
    </span>
  );
}
