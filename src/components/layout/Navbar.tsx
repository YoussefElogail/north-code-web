"use client";

import { useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Sticky glassmorphic agency navigation bar with glowing logo border,
 * reading scroll-progress bar, and smooth hash scrolling.
 */
export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const navItems = [
    { href: "/#services", hash: "services", label: tNav("services"), match: "/#services" },
    { href: "/projects", hash: null, label: tNav("work"), match: "/projects" },
    { href: "/#process", hash: "process", label: tNav("process"), match: "/#process" },
    { href: "/contact", hash: null, label: tNav("contact"), match: "/contact" },
  ] as const;

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    hash: string | null
  ) => {
    setMobileOpen(false);
    if (!hash || pathname !== "/") {
      return;
    }
    const target = document.getElementById(hash);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${hash}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-nc-border/90 bg-nc-midnight/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo size="sm" />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main Navigation" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => {
            const isActive =
              item.match === "/projects"
                ? pathname.startsWith("/projects")
                : item.match === "/contact"
                  ? pathname.startsWith("/contact")
                  : false;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.hash)}
                className={cn(
                  "group relative py-1 text-sm font-medium transition-colors",
                  isActive ? "text-white" : "text-nc-muted hover:text-white"
                )}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 -bottom-0.5 h-0.5 origin-center rounded-full bg-gradient-to-r from-nc-indigo via-nc-violet to-nc-lavender transition-transform duration-300",
                    isActive
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
          <Link href="/contact">
            <Button size="sm" className="nc-btn-shimmer">
              {tCommon("startProject")}
            </Button>
          </Link>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? tCommon("closeMenu") : tCommon("openMenu")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-nc-border bg-nc-surface text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Glowing scroll reading progress bar */}
      <div
        dir="ltr"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden"
      >
        <motion.div
          style={{ scaleX }}
          className="h-full w-full origin-left bg-gradient-to-r from-nc-indigo via-nc-violet to-nc-lavender shadow-[0_0_10px_rgba(139,92,246,0.75)]"
        />
      </div>

      {/* Mobile slide-down drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-nc-border bg-nc-midnight md:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-4">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.hash)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-nc-muted transition-colors hover:bg-nc-surface hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="mt-2"
              >
                <Button className="nc-btn-shimmer w-full">
                  {tCommon("startProject")}
                </Button>
              </Link>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
