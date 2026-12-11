"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  /** Vertical offset in pixels before settling */
  y?: number;
  delay?: number;
  /** When > 0, animates direct children sequentially */
  stagger?: number;
}

/**
 * Performance-safe GSAP scroll reveal:
 * - Animates GPU-composited properties only (`transform` and `opacity`).
 * - Respects `prefers-reduced-motion` via `gsap.matchMedia()`.
 * - Cleans up automatically on route change via `useGSAP`.
 */
export function ScrollReveal({
  children,
  className,
  y = 22,
  delay = 0,
  stagger = 0,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const targets =
          stagger > 0 && container.children.length > 0
            ? Array.from(container.children)
            : container;

        gsap.from(targets, {
          y,
          scale: 0.97,
          opacity: 0,
          duration: 0.65,
          delay,
          stagger: stagger > 0 ? stagger : 0,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: container,
            start: "top 88%",
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [y, delay, stagger] }
  );

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}
