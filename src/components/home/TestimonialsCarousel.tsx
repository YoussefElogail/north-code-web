"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { getLocalizedField, type Locale, type TestimonialDTO } from "@/types/portfolio";

interface TestimonialsCarouselProps {
  locale: Locale;
  testimonials: TestimonialDTO[];
}

function getInitials(name: string): string {
  const cleaned = name.split("—")[0]?.trim() || name.trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const [first = "", second = ""] = parts;
  if (!first) return "NC";
  if (!second) return first.slice(0, 2).toUpperCase();
  return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
}

function ClientAvatar({
  name,
  avatar,
}: {
  name: string;
  avatar: string | null;
}) {
  const [imgError, setImgError] = useState(false);

  if (avatar && !imgError) {
    return (
      <img
        src={avatar}
        alt={name}
        loading="lazy"
        onError={() => setImgError(true)}
        className="h-11 w-11 shrink-0 rounded-full border border-nc-violet/40 object-cover"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-nc-violet/40 bg-gradient-to-br from-nc-indigo to-nc-violet text-xs font-bold text-white shadow-[0_0_16px_rgba(124,58,237,0.28)]"
    >
      {getInitials(name)}
    </div>
  );
}

/**
 * Horizontal moving marquee carousel for verified client testimonials.
 * Uses dir="ltr" on the moving track so CSS translate3d(-50%) loops smoothly
 * in both Arabic RTL and English LTR layouts, while each card keeps the active locale direction.
 */
export function TestimonialsCarousel({
  locale,
  testimonials,
}: TestimonialsCarouselProps) {
  // Repeat items if fewer than 3 so the horizontal track fills wide screens smoothly
  const baseItems =
    testimonials.length >= 3
      ? testimonials
      : testimonials.length === 2
        ? [...testimonials, ...testimonials]
        : [...testimonials, ...testimonials, ...testimonials];

  const renderCard = (item: TestimonialDTO, key: string) => {
    const quote = getLocalizedField(locale, item.contentAr, item.contentEn);
    const role = getLocalizedField(locale, item.roleAr, item.roleEn);
    const displayName =
      locale === "ar"
        ? item.clientName.split("—")[0]?.trim() || item.clientName
        : item.clientName.includes("—")
          ? item.clientName.split("—")[1]?.trim() || item.clientName
          : item.clientName;

    return (
      <article
        key={key}
        dir={locale === "ar" ? "rtl" : "ltr"}
        className="flex w-[310px] shrink-0 flex-col justify-between rounded-2xl border border-nc-border bg-nc-surface/95 p-6 transition-all duration-300 hover:border-nc-violet/60 hover:shadow-[0_0_24px_rgba(124,58,237,0.22)] sm:w-[370px]"
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <span className="text-sm text-nc-lavender" aria-hidden="true">
              ✦
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-white/90">
            &ldquo;{quote}&rdquo;
          </p>
        </div>

        <div className="mt-6 flex items-center gap-3 border-t border-nc-border/70 pt-4">
          <ClientAvatar name={displayName} avatar={item.avatar} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">{displayName}</p>
            <p className="truncate text-xs text-nc-muted">{role}</p>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="nc-marquee-container relative overflow-hidden py-2">
      {/* Subtle side fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-nc-midnight to-transparent sm:w-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-nc-midnight to-transparent sm:w-20"
      />

      <div dir="ltr" className="nc-marquee-track">
        <div className="flex shrink-0 items-stretch gap-6 pr-6">
          {baseItems.map((item, idx) => renderCard(item, `a-${item.id}-${idx}`))}
        </div>
        <div
          aria-hidden="true"
          className="flex shrink-0 items-stretch gap-6 pr-6"
        >
          {baseItems.map((item, idx) => renderCard(item, `b-${item.id}-${idx}`))}
        </div>
      </div>
    </div>
  );
}
