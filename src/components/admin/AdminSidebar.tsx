"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Tags,
  Users,
  X,
} from "lucide-react";
import { AdminLangSwitcher } from "@/components/admin/AdminLangSwitcher";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { ADMIN_DICT, type AdminLocale } from "@/lib/admin-i18n";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/portfolio";

interface AdminSidebarProps {
  user: {
    name: string;
    email: string;
    role: UserRole;
  };
  locale: AdminLocale;
  projectsCount: number;
  newInquiriesCount: number;
}

export function AdminSidebar({
  user,
  locale,
  projectsCount,
  newInquiriesCount,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user.role === "ADMIN";
  const t = ADMIN_DICT[locale].sidebar;

  const navItems = [
    {
      href: "/admin",
      label: t.overview,
      icon: LayoutDashboard,
      visible: true,
    },
    {
      href: "/admin/projects",
      label: t.projects,
      icon: FolderKanban,
      badge: projectsCount,
      visible: true,
    },
    {
      href: "/admin/inquiries",
      label: t.inquiries,
      icon: Inbox,
      badge: newInquiriesCount > 0 ? newInquiriesCount : undefined,
      highlightBadge: newInquiriesCount > 0,
      visible: true,
    },
    {
      href: "/admin/cv",
      label: t.cv,
      icon: FileText,
      visible: isAdmin,
    },
    {
      href: "/admin/taxonomy",
      label: t.taxonomy,
      icon: Tags,
      visible: isAdmin,
    },
    {
      href: "/admin/testimonials",
      label: t.testimonials,
      icon: MessageSquareQuote,
      visible: isAdmin,
    },
    {
      href: "/admin/team",
      label: t.team,
      icon: Users,
      visible: isAdmin,
    },
  ].filter((item) => item.visible);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-6 flex items-center justify-between gap-2 px-1 pt-1">
          <Link href="/admin" onClick={() => setMobileOpen(false)}>
            <BrandLogo size="sm" showTagline tagline={t.tagline} />
          </Link>
          <AdminLangSwitcher locale={locale} />
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border border-nc-violet/45 bg-nc-midnight text-white shadow-[0_0_16px_rgba(99,102,241,0.2)]"
                    : "text-nc-muted hover:bg-nc-midnight/60 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      isActive ? "text-nc-lavender" : "text-nc-muted"
                    )}
                  />
                  <span>{item.label}</span>
                </span>

                {typeof item.badge === "number" ? (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      item.highlightBadge
                        ? "nc-gradient-bg text-white"
                        : "bg-nc-midnight text-nc-muted"
                    )}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logged-in user card + Logout */}
      <div className="rounded-xl border border-nc-border bg-nc-midnight p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user.name}
            </p>
            <p dir="ltr" className="truncate text-[11px] text-nc-muted">
              {user.email}
            </p>
          </div>
          <Badge variant={isAdmin ? "gradient" : "amber"}>{user.role}</Badge>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-nc-border pt-3">
          <Link
            href={`/${locale}`}
            className="text-xs text-nc-muted transition-colors hover:text-white"
          >
            {t.viewLiveSite}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300 transition-colors hover:text-rose-200 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="flex h-14 items-center justify-between border-b border-nc-border bg-nc-surface px-4 lg:hidden">
        <BrandLogo size="sm" />
        <div className="flex items-center gap-2">
          <AdminLangSwitcher locale={locale} />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle admin menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-nc-border bg-nc-midnight text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-e border-nc-border bg-nc-surface">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-e border-nc-border bg-nc-surface lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>
    </>
  );
}
