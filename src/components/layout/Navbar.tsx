"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * Sticky glassmorphic agency navigation bar.
 * Intentionally excludes unlisted `/engineering` and `/admin` routes.
 */
export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");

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
        <Link href="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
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
                  "text-sm font-medium transition-colors",
                  isActive
                    ? "text-white underline decoration-nc-violet decoration-2 underline-offset-8"
                    : "text-nc-muted hover:text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
          <Link href="/contact">
            <Button size="sm">{tCommon("startProject")}</Button>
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
                <Button className="w-full">{tCommon("startProject")}</Button>
              </Link>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
