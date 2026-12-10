import Link from "next/link";
import {
  Briefcase,
  FileText,
  FolderKanban,
  Inbox,
  PencilRuler,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminOverviewPage() {
  const user = await getSessionUser();
  const isAdmin = user?.role === "ADMIN";

  const [
    publishedCount,
    draftsCount,
    newClientCount,
    recruiterCount,
    recentInquiries,
    recentProjects,
  ] = prisma
    ? await Promise.all([
        prisma.project.count({ where: { status: "PUBLISHED" } }),
        prisma.project.count({ where: { status: "DRAFT" } }),
        prisma.inquiry.count({ where: { source: "CLIENT", status: "NEW" } }),
        prisma.inquiry.count({ where: { source: "RECRUITER" } }),
        prisma.inquiry.findMany({
          take: 5,
          orderBy: { createdAt: "desc" },
        }),
        prisma.project.findMany({
          take: 5,
          orderBy: { updatedAt: "desc" },
          include: { category: { select: { nameEn: true } } },
        }),
      ])
    : [0, 0, 0, 0, [], []];

  const kpis = [
    {
      label: "Published Projects",
      value: publishedCount,
      badge: "LIVE",
      icon: FolderKanban,
    },
    {
      label: "Drafts Pending Review",
      value: draftsCount,
      badge: "PENDING",
      icon: PencilRuler,
    },
    {
      label: "New Client Inquiries",
      value: newClientCount,
      badge: "CLIENT",
      icon: Inbox,
    },
    {
      label: "Recruiter Inquiries",
      value: recruiterCount,
      badge: "PRIORITY",
      icon: Briefcase,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Dashboard Overview &amp; Inquiries
          </h1>
          <p className="mt-1 text-sm text-nc-muted">
            Internal CRM &amp; Portfolio Operations • Role:{" "}
            <span className="font-semibold text-nc-lavender">{user?.role}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin ? (
            <Link href="/admin/cv">
              <Button variant="secondary" size="sm" className="gap-2">
                <FileText className="h-4 w-4 text-nc-lavender" />
                <span>Update CV</span>
              </Button>
            </Link>
          ) : null}
          <Link href="/admin/projects">
            <Button size="sm">+ Manage Projects</Button>
          </Link>
        </div>
      </div>

      {/* Top KPI Summary Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-nc-border bg-nc-surface p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-nc-muted">{item.label}</p>
                <Icon className="h-4 w-4 text-nc-lavender" />
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-display text-3xl font-bold text-white">
                  {item.value}
                </span>
                <Badge variant="outline">{item.badge}</Badge>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Inquiries + Recent Projects */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">
              Recent Inquiries
            </h2>
            <Link
              href="/admin/inquiries"
              className="text-xs font-semibold text-nc-lavender hover:underline"
            >
              Open Full Inbox →
            </Link>
          </div>

          <div className="space-y-3">
            {recentInquiries.length === 0 ? (
              <p className="text-sm text-nc-muted">No inquiries recorded yet.</p>
            ) : (
              recentInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="flex items-center justify-between rounded-xl border border-nc-border bg-nc-midnight px-4 py-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-nc-lavender">
                        {inq.referenceCode}
                      </span>
                      <span className="text-sm font-medium text-white">
                        {inq.name}
                      </span>
                    </div>
                    <p className="text-xs text-nc-muted">
                      {inq.projectType} • {inq.budgetRange || "Flexible"}
                    </p>
                  </div>
                  <Badge variant={inq.status === "NEW" ? "gradient" : "outline"}>
                    {inq.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">
              Portfolio Status
            </h2>
            <Link
              href="/admin/projects"
              className="text-xs font-semibold text-nc-lavender hover:underline"
            >
              Manage All →
            </Link>
          </div>

          <div className="space-y-3">
            {recentProjects.map((proj) => (
              <div
                key={proj.id}
                className="flex items-center justify-between rounded-xl border border-nc-border bg-nc-midnight px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-white">
                    {proj.titleEn}
                  </p>
                  <p className="text-xs text-nc-muted">
                    {proj.scope} • {proj.category.nameEn}
                  </p>
                </div>
                <Badge
                  variant={proj.status === "PUBLISHED" ? "emerald" : "amber"}
                >
                  {proj.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
