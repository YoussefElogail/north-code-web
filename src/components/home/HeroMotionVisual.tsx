"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Sparkles } from "lucide-react";

const HERO_STARS = [
  { top: "14%", left: "8%", delay: "0s", size: "text-sm" },
  { top: "24%", left: "44%", delay: "1.1s", size: "text-xs" },
  { top: "68%", left: "16%", delay: "2.2s", size: "text-base" },
  { top: "18%", right: "10%", delay: "0.7s", size: "text-sm" },
  { top: "74%", right: "8%", delay: "1.8s", size: "text-xs" },
  { top: "48%", right: "46%", delay: "2.9s", size: "text-xs" },
];

/**
 * Animated radial aurora orbs + twinkling 4-point North Star motifs
 * lighting the dark Hero backdrop cleanly on the GPU.
 */
export function HeroAmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Primary indigo/violet aurora orb */}
      <div
        className="nc-aurora-a absolute -top-32 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full blur-[125px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.62) 0%, rgba(99,102,241,0.28) 48%, transparent 76%)",
        }}
      />

      {/* Secondary indigo-lavender ambient glow */}
      <div
        className="nc-aurora-b absolute -bottom-24 right-[8%] h-[360px] w-[480px] rounded-full blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(99,102,241,0.45) 0%, rgba(167,139,250,0.18) 52%, transparent 75%)",
        }}
      />

      {/* Soft top edge luminous rim */}
      <div
        className="absolute inset-x-0 top-0 h-px opacity-70"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(167,139,250,0.65) 50%, transparent 100%)",
        }}
      />

      {/* Subtle twinkling 4-point North Stars */}
      {HERO_STARS.map((star, index) => (
        <span
          key={index}
          style={{
            top: star.top,
            left: star.left,
            right: star.right,
            animationDelay: star.delay,
          }}
          className={`nc-twinkle absolute text-nc-lavender/75 select-none ${star.size}`}
        >
          ✦
        </span>
      ))}
    </div>
  );
}

interface HeroShowcaseCardProps {
  locale: string;
  windowTitle: string;
  windowSubtitle: string;
  growthBadge: string;
  uptimeLabel: string;
  uptimeValue: string;
  latencyLabel: string;
  latencyValue: string;
  lighthouseLabel: string;
  lighthouseValue: string;
}

const LIVE_HIGHLIGHTS = {
  ar: [
    "✦ طلب جديد • متجر سدر للعطور",
    "✦ سرعة تصفح فائقة • +38% تفاعل العملاء",
    "✦ جاهز لأسواق مصر والخليج 24/7",
  ],
  en: [
    "✦ New Store Order • Instant Mobile Checkout",
    "✦ +38% Customer Engagement Growth",
    "✦ Ready for Egypt & GCC Markets 24/7",
  ],
} as const;

const EQUALIZER_BARS = [
  { height: [10, 20, 12], duration: 1.5 },
  { height: [16, 8, 22], duration: 1.8 },
  { height: [12, 24, 14], duration: 1.35 },
  { height: [18, 10, 20], duration: 1.65 },
  { height: [11, 22, 13], duration: 1.45 },
];

/**
 * Interactive 3D-tilting & levitating motion-graphic showcase card in Hero
 * featuring a travelling luminous spark along the growth path, sonar rings,
 * equalizer bars, and a cycling commercial highlight ticker.
 */
export function HeroShowcaseCard({
  locale,
  windowTitle,
  windowSubtitle,
  growthBadge,
  uptimeLabel,
  uptimeValue,
  latencyLabel,
  latencyValue,
  lighthouseLabel,
  lighthouseValue,
}: HeroShowcaseCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tickerIndex, setTickerIndex] = useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4.5, 4.5]), {
    stiffness: 180,
    damping: 22,
  });

  const highlights = locale === "ar" ? LIVE_HIGHLIGHTS.ar : LIVE_HIGHLIGHTS.en;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % highlights.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [highlights.length]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div style={{ perspective: 1000 }}>
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        animate={{ y: [-4, 4, -4] }}
        transition={{
          y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
        }}
        className="relative rounded-2xl border border-nc-violet/35 bg-nc-surface/95 p-5 shadow-[0_0_52px_rgba(124,58,237,0.26)] backdrop-blur-md"
      >
        {/* Breathing outer border aura */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.35, 0.72, 0.35] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -inset-px -z-10 rounded-2xl bg-gradient-to-br from-nc-indigo/40 via-nc-violet/25 to-transparent blur-md"
        />

        {/* Window bar */}
        <div className="mb-4 flex items-center justify-between border-b border-nc-border pb-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/75" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
          </div>
          <span className="font-mono text-[11px] tracking-wider text-nc-muted">
            {windowTitle}
          </span>
        </div>

        {/* Motion-Graphic Live Telemetry Panel */}
        <div className="relative overflow-hidden rounded-xl border border-nc-border bg-nc-midnight p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-nc-lavender">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              {windowSubtitle}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {growthBadge}
            </span>
          </div>

          <div className="relative">
            {/* Animated Equalizer Bars */}
            <div
              aria-hidden="true"
              className="absolute top-1 right-1 z-10 flex h-6 items-end gap-1 rounded-lg border border-nc-border/70 bg-nc-surface/80 px-2 py-1"
            >
              {EQUALIZER_BARS.map((bar, idx) => (
                <motion.span
                  key={idx}
                  animate={{ height: bar.height }}
                  transition={{
                    duration: bar.duration,
                    repeat: Infinity,
                    repeatType: "mirror",
                    ease: "easeInOut",
                  }}
                  className="w-1 rounded-full bg-gradient-to-t from-nc-indigo to-nc-lavender"
                />
              ))}
            </div>

            <svg
              viewBox="0 0 420 130"
              className="h-28 w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="ncHeroArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="ncHeroLine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="55%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#A78BFA" />
                </linearGradient>
                <radialGradient id="ncSparkGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="45%" stopColor="#A78BFA" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
                </radialGradient>
              </defs>

              <motion.path
                d="M0 105 C65 95, 105 70, 165 76 C220 82, 265 40, 325 32 C365 27, 395 16, 420 12 L420 130 L0 130 Z"
                fill="url(#ncHeroArea)"
                initial={{ opacity: 0.35 }}
                animate={{ opacity: [0.35, 0.85, 0.35] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
              />

              <motion.path
                id="ncHeroCurvePath"
                d="M0 105 C65 95, 105 70, 165 76 C220 82, 265 40, 325 32 C365 27, 395 16, 420 12"
                fill="none"
                stroke="url(#ncHeroLine)"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0.25, opacity: 0.7 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.4, ease: "easeOut" }}
              />

              {/* Travelling luminous spark along growth trajectory */}
              <circle r="10" fill="url(#ncSparkGlow)">
                <animateMotion
                  dur="3.8s"
                  repeatCount="indefinite"
                  path="M0 105 C65 95, 105 70, 165 76 C220 82, 265 40, 325 32 C365 27, 395 16, 420 12"
                />
              </circle>
              <circle r="3.5" fill="#FFFFFF">
                <animateMotion
                  dur="3.8s"
                  repeatCount="indefinite"
                  path="M0 105 C65 95, 105 70, 165 76 C220 82, 265 40, 325 32 C365 27, 395 16, 420 12"
                />
              </circle>

              {/* Anchor & Sonar Peak Nodes */}
              <circle cx="325" cy="32" r="4" fill="#FFFFFF" />
              <motion.circle
                cx="420"
                cy="12"
                fill="none"
                stroke="#A78BFA"
                strokeWidth="1.5"
                initial={{ r: 5, opacity: 0.85 }}
                animate={{ r: 16, opacity: 0 }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
              />
              <circle cx="420" cy="12" r="4.5" fill="#A78BFA" />
            </svg>
          </div>

          {/* Cycling Live Business Activity Pill */}
          <div className="mt-2 flex h-8 items-center overflow-hidden rounded-lg border border-nc-border/70 bg-nc-surface/80 px-3">
            <AnimatePresence mode="wait">
              <motion.p
                key={tickerIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="truncate text-xs font-medium text-white/90"
              >
                {highlights[tickerIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        {/* 3 Business Value KPI sub-tiles */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-nc-border bg-nc-midnight p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-nc-violet/60">
            <p className="text-[10px] font-medium tracking-wider text-nc-muted uppercase">
              {uptimeLabel}
            </p>
            <p className="mt-1 font-display text-base font-bold text-white sm:text-lg">
              {uptimeValue}
            </p>
          </div>
          <div className="rounded-xl border border-nc-border bg-nc-midnight p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-nc-violet/60">
            <p className="text-[10px] font-medium tracking-wider text-nc-muted uppercase">
              {latencyLabel}
            </p>
            <p className="mt-1 font-display text-base font-bold text-nc-lavender sm:text-lg">
              {latencyValue}
            </p>
          </div>
          <div className="rounded-xl border border-nc-border border-t-nc-violet bg-nc-midnight p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-nc-lavender/70">
            <p className="text-[10px] font-medium tracking-wider text-nc-muted uppercase">
              {lighthouseLabel}
            </p>
            <p className="mt-1 font-display text-base font-bold text-white sm:text-lg">
              {lighthouseValue}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
