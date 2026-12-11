"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";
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

function wrapOffset(value: number, halfWidth: number): number {
  if (halfWidth <= 0) return 0;
  let wrapped = value % halfWidth;
  if (wrapped > 0) wrapped -= halfWidth;
  return wrapped;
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
        draggable={false}
        onError={() => setImgError(true)}
        className="h-11 w-11 shrink-0 rounded-full border border-nc-violet/40 object-cover select-none"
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
 * 60fps auto-scrolling & draggable (mouse + touch) infinite testimonials slider
 * with smooth exponential velocity easing, hover slowdown/pause, and Prev/Next nudge buttons.
 */
export function TestimonialsCarousel({
  locale,
  testimonials,
}: TestimonialsCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const currentSpeedRef = useRef(-44);
  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const pointerDownRef = useRef(false);
  const capturedRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startOffsetRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);

  const [isDragging, setIsDragging] = useState(false);

  // Repeat items until each half-track is at least 6 cards wide (>= 2,000px)
  // so the viewport stays 100% filled at every wrapped offset.
  const baseItems: TestimonialDTO[] = [];
  if (testimonials.length > 0) {
    while (baseItems.length < 6) {
      baseItems.push(...testimonials);
    }
  }

  const getHalfWidth = () =>
    firstGroupRef.current?.getBoundingClientRect().width ??
    (trackRef.current ? trackRef.current.scrollWidth / 2 : 0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const baseAutoSpeed = prefersReducedMotion ? -20 : -44;
    currentSpeedRef.current = baseAutoSpeed;

    let rafId = 0;
    let prevTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const halfWidth = getHalfWidth();

      if (!isDraggingRef.current && halfWidth > 0) {
        const targetSpeed = isHoveredRef.current ? 0 : baseAutoSpeed;
        const ease = 1 - Math.exp(-4.5 * dt);
        currentSpeedRef.current += (targetSpeed - currentSpeedRef.current) * ease;

        offsetRef.current = wrapOffset(
          offsetRef.current + currentSpeedRef.current * dt,
          halfWidth
        );
        track.style.transform = `translate3d(${offsetRef.current.toFixed(3)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [testimonials.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;

    pointerDownRef.current = true;
    capturedRef.current = false;
    pointerIdRef.current = e.pointerId;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    startOffsetRef.current = offsetRef.current;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    currentSpeedRef.current = 0;

    // Mouse captures immediately; touch waits to confirm horizontal intent vs vertical scroll
    if (e.pointerType === "mouse") {
      isDraggingRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
        capturedRef.current = true;
      } catch {
        // Safe fallback if element detaches
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    const track = trackRef.current;
    if (!track) return;

    const dxFromStart = e.clientX - startXRef.current;
    const dyFromStart = e.clientY - startYRef.current;

    if (!isDraggingRef.current) {
      // If user moves vertically first on touch, abort drag to preserve native page scrolling
      if (Math.abs(dyFromStart) > 8 && Math.abs(dyFromStart) >= Math.abs(dxFromStart)) {
        pointerDownRef.current = false;
        return;
      }
      if (Math.abs(dxFromStart) > 6 && Math.abs(dxFromStart) > Math.abs(dyFromStart)) {
        isDraggingRef.current = true;
        setIsDragging(true);
        startXRef.current = e.clientX;
        startOffsetRef.current = offsetRef.current;
        lastXRef.current = e.clientX;
        lastTimeRef.current = performance.now();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
          capturedRef.current = true;
        } catch {
          // Safe fallback
        }
      } else {
        return;
      }
    }

    const halfWidth = getHalfWidth();
    const now = performance.now();
    const dt = Math.max((now - lastTimeRef.current) / 1000, 0.004);
    const instantVelocity = (e.clientX - lastXRef.current) / dt;
    const clampedInstant = Math.max(-1800, Math.min(1800, instantVelocity));
    currentSpeedRef.current =
      currentSpeedRef.current * 0.5 + clampedInstant * 0.5;

    lastXRef.current = e.clientX;
    lastTimeRef.current = now;

    const dx = e.clientX - startXRef.current;
    offsetRef.current = wrapOffset(startOffsetRef.current + dx, halfWidth);
    track.style.transform = `translate3d(${offsetRef.current.toFixed(3)}px, 0, 0)`;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (capturedRef.current && pointerIdRef.current !== null) {
      try {
        if (e.currentTarget.hasPointerCapture(pointerIdRef.current)) {
          e.currentTarget.releasePointerCapture(pointerIdRef.current);
        }
      } catch {
        // Ignore if pointer already released
      }
    }
    pointerDownRef.current = false;
    capturedRef.current = false;
    pointerIdRef.current = null;
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const nudgeTrack = (deltaVelocity: number) => {
    currentSpeedRef.current = Math.max(
      -1800,
      Math.min(1800, currentSpeedRef.current + deltaVelocity)
    );
  };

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
    <div className="space-y-4">
      {/* Keep dir="ltr" directly on the overflow-hidden viewport so the wide track always anchors at left: 0 in both AR & EN */}
      <div
        dir="ltr"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
        className={cn(
          "relative overflow-hidden py-2 touch-pan-y select-none",
          isDragging ? "cursor-grabbing" : "cursor-grab"
        )}
      >
        {/* Subtle side fade masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-nc-midnight to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-nc-midnight to-transparent sm:w-20"
        />

        <div
          ref={trackRef}
          className="flex w-max will-change-transform"
        >
          <div
            ref={firstGroupRef}
            className="flex shrink-0 items-stretch gap-6 pr-6"
          >
            {baseItems.map((item, idx) =>
              renderCard(item, `a-${item.id}-${idx}`)
            )}
          </div>
          <div
            aria-hidden="true"
            className="flex shrink-0 items-stretch gap-6 pr-6"
          >
            {baseItems.map((item, idx) =>
              renderCard(item, `b-${item.id}-${idx}`)
            )}
          </div>
        </div>
      </div>

      {/* Accessible Prev/Next nudge buttons */}
      <div className="flex items-center justify-end px-1">
        <div dir="ltr" className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => nudgeTrack(1050)}
            aria-label={locale === "ar" ? "السابق" : "Previous testimonial"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-nc-border bg-nc-surface text-nc-muted transition-colors hover:border-nc-violet hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => nudgeTrack(-1050)}
            aria-label={locale === "ar" ? "التالي" : "Next testimonial"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-nc-border bg-nc-surface text-nc-muted transition-colors hover:border-nc-violet hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
