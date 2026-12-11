"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  highlighted?: boolean;
}

/**
 * North Code Dark Tech squircle card with pointer-tracking violet spotlight.
 * Updates CSS variables directly on the DOM node to avoid React re-renders.
 */
export function SpotlightCard({
  children,
  className,
  highlighted = false,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-nc-border bg-nc-surface transition-all duration-300 hover:-translate-y-1 hover:border-nc-violet/55 hover:shadow-[0_0_24px_rgba(124,58,237,0.28)]",
        highlighted && "border-t-2 border-t-nc-violet",
        className
      )}
      {...props}
    >
      {/* Pointer-tracked ambient violet spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(139, 92, 246, 0.12), transparent 65%)",
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
