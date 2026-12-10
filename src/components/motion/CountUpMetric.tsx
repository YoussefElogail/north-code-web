"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface CountUpMetricProps {
  /** Formatted display value such as "+10,000", "+95", "+3", or "7–14" */
  value: string;
  className?: string;
}

/**
 * Animates single numeric KPI counters when entering the viewport.
 * Falls back immediately to static text for ranges (e.g. "7–14") or reduced motion.
 */
export function CountUpMetric({ value, className }: CountUpMetricProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [displayValue, setDisplayValue] = useState(value);

  useGSAP(
    () => {
      const el = spanRef.current;
      if (!el) return;

      // Skip range formats like "7–14"
      if (value.includes("–") || value.includes("-")) {
        return;
      }

      const match = value.match(/^([^\d]*)([\d,]+)(.*)$/);
      if (!match) return;

      const prefix = match[1] ?? "";
      const rawNumber = Number((match[2] ?? "0").replace(/,/g, ""));
      const suffix = match[3] ?? "";
      if (!Number.isFinite(rawNumber) || rawNumber <= 0) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const counter = { current: 0 };
        gsap.to(counter, {
          current: rawNumber,
          duration: 1.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
          onUpdate: () => {
            const formatted = Math.round(counter.current).toLocaleString("en-US");
            setDisplayValue(`${prefix}${formatted}${suffix}`);
          },
          onComplete: () => {
            setDisplayValue(value);
          },
        });
      });

      return () => mm.revert();
    },
    { scope: spanRef, dependencies: [value] }
  );

  return (
    <span ref={spanRef} className={className}>
      {displayValue}
    </span>
  );
}
