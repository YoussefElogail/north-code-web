"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Edit3,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  createProjectAction,
  deleteProjectAction,
  toggleProjectFeaturedAction,
  toggleProjectStatusAction,
  updateProjectAction,
} from "@/actions/admin/projects";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_DICT, type AdminLocale } from "@/lib/admin-i18n";
import { cn } from "@/lib/utils";
import {
  createProjectFormSchema,
  extractZodFieldErrors,
} from "@/lib/validations/admin";
import type {
  CategoryDTO,
  ProjectDTO,
  TechnologyDTO,
  UserRole,
} from "@/types/portfolio";

interface ProjectsManagerProps {
  projects: ProjectDTO[];
  categories: CategoryDTO[];
  technologies: TechnologyDTO[];
  userRole: UserRole;
  locale: AdminLocale;
}

interface FormState {
  id?: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  challengeAr: string;
  challengeEn: string;
  solutionAr: string;
  solutionEn: string;
  metricsAr: string;
  metricsEn: string;
  featuresArText: string;
  featuresEnText: string;
  architectureAr: string;
  architectureEn: string;
  year: string;
  roleAr: string;
  roleEn: string;
  companyName: string;
  thumbnail: string;
  liveUrl: string;
  githubUrl: string;
  scope: "AGENCY" | "ENGINEERING";
  status: "DRAFT" | "PUBLISHED";
  isFeatured: boolean;
  order: number;
  categoryId: string;
  technologyIds: string[];
}

function createEmptyForm(defaultCategoryId: string): FormState {
  return {
    slug: "",
    titleAr: "",
    titleEn: "",
    summaryAr: "",
    summaryEn: "",
    challengeAr: "",
    challengeEn: "",
    solutionAr: "",
    solutionEn: "",
    metricsAr: "",
    metricsEn: "",
    featuresArText: "",
    featuresEnText: "",
    architectureAr: "",
    architectureEn: "",
    year: "2026",
    roleAr: "",
    roleEn: "",
    companyName: "North Code",
    thumbnail: "/brand/north-code-facebook-cover.png",
    liveUrl: "",
    githubUrl: "",
    scope: "AGENCY",
    status: "DRAFT",
    isFeatured: false,
    order: 10,
    categoryId: defaultCategoryId,
    technologyIds: [],
  };
}

function projectToForm(project: ProjectDTO): FormState {
  return {
    id: project.id,
    slug: project.slug,
    titleAr: project.titleAr,
    titleEn: project.titleEn,
    summaryAr: project.summaryAr,
    summaryEn: project.summaryEn,
    challengeAr: project.challengeAr ?? "",
    challengeEn: project.challengeEn ?? "",
    solutionAr: project.solutionAr ?? "",
    solutionEn: project.solutionEn ?? "",
    metricsAr: project.metricsAr ?? "",
    metricsEn: project.metricsEn ?? "",
    featuresArText: project.featuresAr.join("\n"),
    featuresEnText: project.featuresEn.join("\n"),
    architectureAr: project.architectureAr ?? "",
    architectureEn: project.architectureEn ?? "",
    year: project.year ?? "",
    roleAr: project.roleAr ?? "",
    roleEn: project.roleEn ?? "",
    companyName: project.companyName ?? "",
    thumbnail: project.thumbnail,
    liveUrl: project.liveUrl ?? "",
    githubUrl: project.githubUrl ?? "",
    scope: project.scope,
    status: project.status,
    isFeatured: project.isFeatured,
    order: project.order,
    categoryId: project.category.id,
    technologyIds: project.technologies.map((t) => t.id),
  };
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-rose-400">{message}</p>;
}

export function ProjectsManager({
  projects,
  categories,
  technologies,
  userRole,
  locale,
}: ProjectsManagerProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formState, setFormState] = useState<FormState>(() =>
    createEmptyForm(categories[0]?.id ?? "")
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isAdmin = userRole === "ADMIN";
  const isRtl = locale === "ar";
  const t = ADMIN_DICT[locale].projects;
  const f = t.form;

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const openCreate = () => {
    setFieldErrors({});
    setFormState(createEmptyForm(categories[0]?.id ?? ""));
    setModalOpen(true);
  };

  const openEdit = (project: ProjectDTO) => {
    if (!isAdmin && project.status === "PUBLISHED") {
      toast.error(t.assistantEditBlocked);
      return;
    }
    setFieldErrors({});
    setFormState(projectToForm(project));
    setModalOpen(true);
  };

  const toggleTech = (techId: string) => {
    setFormState((prev) => ({
      ...prev,
      technologyIds: prev.technologyIds.includes(techId)
        ? prev.technologyIds.filter((id) => id !== techId)
        : [...prev.technologyIds, techId],
    }));
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const data = new FormData();
      data.append("kind", "image");
      data.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: data,
      });
      const json = (await res.json()) as {
        ok: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.url) {
        toast.error(json.error ?? t.thumbnailUploadFailed);
        return;
      }
      setFormState((prev) => ({ ...prev, thumbnail: json.url! }));
      clearFieldError("thumbnail");
      toast.success(t.thumbnailUploaded);
    } catch {
      toast.error(t.thumbnailNetworkError);
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();

    const payload = {
      slug: formState.slug,
      titleAr: formState.titleAr,
      titleEn: formState.titleEn,
      summaryAr: formState.summaryAr,
      summaryEn: formState.summaryEn,
      challengeAr: formState.challengeAr,
      challengeEn: formState.challengeEn,
      solutionAr: formState.solutionAr,
      solutionEn: formState.solutionEn,
      metricsAr: formState.metricsAr,
      metricsEn: formState.metricsEn,
      featuresAr: formState.featuresArText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      featuresEn: formState.featuresEnText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      architectureAr: formState.architectureAr,
      architectureEn: formState.architectureEn,
      year: formState.year,
      roleAr: formState.roleAr,
      roleEn: formState.roleEn,
      companyName: formState.companyName,
      thumbnail: formState.thumbnail,
      gallery: formState.thumbnail ? [formState.thumbnail] : [],
      liveUrl: formState.liveUrl,
      githubUrl: formState.githubUrl,
      scope: formState.scope,
      status: isAdmin ? formState.status : ("DRAFT" as const),
      isFeatured: isAdmin ? formState.isFeatured : false,
      order: formState.order,
      categoryId: formState.categoryId,
      technologyIds: formState.technologyIds,
    };

    const parsed = createProjectFormSchema(locale).safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      toast.error(t.fixErrorsToast);
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      const res = formState.id
        ? await updateProjectAction(formState.id, payload)
        : await createProjectAction(payload);

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success(formState.id ? t.projectUpdated : t.projectCreated);
      setModalOpen(false);
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {!isAdmin ? (
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
            <span>{t.assistantNotice}</span>
          </div>
        ) : (
          <div />
        )}

        <Button type="button" onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          <span>{t.newProject}</span>
        </Button>
      </div>

      {/* Projects Table */}
      <div className="overflow-hidden rounded-2xl border border-nc-border bg-nc-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-nc-border bg-nc-midnight/70 text-[11px] font-semibold tracking-wider text-nc-muted uppercase">
              <tr>
                <th className="px-4 py-3.5">{t.projectCol}</th>
                <th className="px-4 py-3.5">{t.scopeCol}</th>
                <th className="px-4 py-3.5">{t.categoryCol}</th>
                <th className="px-4 py-3.5">{t.statusCol}</th>
                <th className="px-4 py-3.5 text-center">{t.featuredCol}</th>
                <th className="px-4 py-3.5 text-end">{t.actionsCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nc-border/70">
              {projects.map((proj) => {
                const canEdit = isAdmin || proj.status === "DRAFT";
                return (
                  <tr key={proj.id} className="hover:bg-nc-elevated/40">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-nc-border bg-nc-midnight">
                          <Image
                            src={proj.thumbnail}
                            alt={proj.titleEn}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-white">
                            {isRtl ? proj.titleAr : proj.titleEn}
                          </p>
                          <p className="text-xs text-nc-muted">
                            {isRtl ? proj.titleEn : proj.titleAr}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          proj.scope === "AGENCY" ? "gradient" : "outline"
                        }
                      >
                        {proj.scope === "AGENCY"
                          ? t.scopeAgencyBadge
                          : t.scopeEngineeringBadge}
                      </Badge>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-nc-muted">
                      {isRtl ? proj.category.nameAr : proj.category.nameEn}
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          proj.status === "PUBLISHED" ? "emerald" : "amber"
                        }
                      >
                        {proj.status === "PUBLISHED"
                          ? t.statusPublishedBadge
                          : t.statusDraftBadge}
                      </Badge>
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        disabled={!isAdmin || isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await toggleProjectFeaturedAction(
                              proj.id,
                              !proj.isFeatured
                            );
                            if (!res.ok) toast.error(res.error);
                            else router.refresh();
                          })
                        }
                        title={
                          isAdmin
                            ? t.toggleFeaturedTitle
                            : t.adminOnlyTitle
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-nc-border bg-nc-midnight disabled:opacity-40 cursor-pointer"
                      >
                        <Star
                          className={cn(
                            "h-4 w-4",
                            proj.isFeatured
                              ? "fill-amber-400 text-amber-400"
                              : "text-nc-muted"
                          )}
                        />
                      </button>
                    </td>

                    <td className="px-4 py-3.5 text-end">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={!canEdit}
                          onClick={() => openEdit(proj)}
                          className="gap-1.5"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>{t.edit}</span>
                        </Button>

                        {isAdmin ? (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              disabled={isPending}
                              onClick={() =>
                                startTransition(async () => {
                                  const nextStatus =
                                    proj.status === "PUBLISHED"
                                      ? "DRAFT"
                                      : "PUBLISHED";
                                  const res = await toggleProjectStatusAction(
                                    proj.id,
                                    nextStatus
                                  );
                                  if (!res.ok) toast.error(res.error);
                                  else {
                                    toast.success(
                                      nextStatus === "PUBLISHED"
                                        ? t.markedPublished
                                        : t.markedDraft
                                    );
                                    router.refresh();
                                  }
                                })
                              }
                            >
                              {proj.status === "PUBLISHED"
                                ? t.unpublish
                                : t.publish}
                            </Button>

                            <Button
                              type="button"
                              size="icon"
                              variant="destructive"
                              disabled={isPending}
                              onClick={() =>
                                startTransition(async () => {
                                  const res = await deleteProjectAction(proj.id);
                                  if (!res.ok) toast.error(res.error);
                                  else {
                                    toast.success(t.projectDeleted);
                                    router.refresh();
                                  }
                                })
                              }
                              aria-label={t.deleteAria}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Slide-Over Modal */}
      <AnimatePresence>
        {modalOpen ? (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: isRtl ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "-100%" : "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="relative z-10 h-full w-full max-w-2xl overflow-y-auto border-s border-nc-border bg-nc-surface p-6 shadow-2xl"
            >
              <div className="mb-6 flex items-center justify-between border-b border-nc-border pb-4">
                <h2 className="font-display text-xl font-bold text-white">
                  {formState.id ? t.editProject : t.newProject}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-nc-border text-nc-muted hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSave} noValidate className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.slugLabel}
                    </label>
                    <Input
                      dir="ltr"
                      value={formState.slug}
                      onChange={(e) => {
                        clearFieldError("slug");
                        setFormState((p) => ({ ...p, slug: e.target.value }));
                      }}
                      placeholder={f.slugPlaceholder}
                      className={
                        fieldErrors.slug ? "border-rose-500/70" : undefined
                      }
                    />
                    <FieldError message={fieldErrors.slug} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.categoryLabel}
                    </label>
                    <select
                      value={formState.categoryId}
                      onChange={(e) => {
                        clearFieldError("categoryId");
                        setFormState((p) => ({
                          ...p,
                          categoryId: e.target.value,
                        }));
                      }}
                      className={cn(
                        "flex h-11 w-full rounded-lg border border-nc-border bg-nc-midnight px-3 text-sm text-white",
                        fieldErrors.categoryId && "border-rose-500/70"
                      )}
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {isRtl
                            ? `${cat.nameAr} (${cat.nameEn})`
                            : `${cat.nameEn} (${cat.nameAr})`}
                        </option>
                      ))}
                    </select>
                    <FieldError message={fieldErrors.categoryId} />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.titleEnLabel}
                    </label>
                    <Input
                      dir="ltr"
                      placeholder={f.titleEnPlaceholder}
                      value={formState.titleEn}
                      onChange={(e) => {
                        clearFieldError("titleEn");
                        setFormState((p) => ({ ...p, titleEn: e.target.value }));
                      }}
                      className={
                        fieldErrors.titleEn ? "border-rose-500/70" : undefined
                      }
                    />
                    <FieldError message={fieldErrors.titleEn} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.titleArLabel}
                    </label>
                    <Input
                      dir="rtl"
                      placeholder={f.titleArPlaceholder}
                      value={formState.titleAr}
                      onChange={(e) => {
                        clearFieldError("titleAr");
                        setFormState((p) => ({ ...p, titleAr: e.target.value }));
                      }}
                      className={
                        fieldErrors.titleAr ? "border-rose-500/70" : undefined
                      }
                    />
                    <FieldError message={fieldErrors.titleAr} />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.scopeLabel}
                    </label>
                    <select
                      value={formState.scope}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          scope: e.target.value as "AGENCY" | "ENGINEERING",
                        }))
                      }
                      className="flex h-11 w-full rounded-lg border border-nc-border bg-nc-midnight px-3 text-sm text-white"
                    >
                      <option value="AGENCY">{f.scopeAgencyOption}</option>
                      <option value="ENGINEERING">
                        {f.scopeEngineeringOption}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.companyLabel}
                    </label>
                    <Input
                      placeholder={f.companyPlaceholder}
                      value={formState.companyName}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          companyName: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.summaryEnLabel}
                    </label>
                    <Textarea
                      dir="ltr"
                      placeholder={f.summaryEnPlaceholder}
                      value={formState.summaryEn}
                      onChange={(e) => {
                        clearFieldError("summaryEn");
                        setFormState((p) => ({
                          ...p,
                          summaryEn: e.target.value,
                        }));
                      }}
                      className={
                        fieldErrors.summaryEn ? "border-rose-500/70" : undefined
                      }
                    />
                    <FieldError message={fieldErrors.summaryEn} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.summaryArLabel}
                    </label>
                    <Textarea
                      dir="rtl"
                      placeholder={f.summaryArPlaceholder}
                      value={formState.summaryAr}
                      onChange={(e) => {
                        clearFieldError("summaryAr");
                        setFormState((p) => ({
                          ...p,
                          summaryAr: e.target.value,
                        }));
                      }}
                      className={
                        fieldErrors.summaryAr ? "border-rose-500/70" : undefined
                      }
                    />
                    <FieldError message={fieldErrors.summaryAr} />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.challengeEnLabel}
                    </label>
                    <Textarea
                      dir="ltr"
                      placeholder={f.challengeEnPlaceholder}
                      value={formState.challengeEn}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          challengeEn: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.challengeArLabel}
                    </label>
                    <Textarea
                      dir="rtl"
                      placeholder={f.challengeArPlaceholder}
                      value={formState.challengeAr}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          challengeAr: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.solutionEnLabel}
                    </label>
                    <Textarea
                      dir="ltr"
                      placeholder={f.solutionEnPlaceholder}
                      value={formState.solutionEn}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          solutionEn: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.solutionArLabel}
                    </label>
                    <Textarea
                      dir="rtl"
                      placeholder={f.solutionArPlaceholder}
                      value={formState.solutionAr}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          solutionAr: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.metricsEnLabel}
                    </label>
                    <Input
                      dir="ltr"
                      placeholder={f.metricsEnPlaceholder}
                      value={formState.metricsEn}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          metricsEn: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.metricsArLabel}
                    </label>
                    <Input
                      dir="rtl"
                      placeholder={f.metricsArPlaceholder}
                      value={formState.metricsAr}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          metricsAr: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.featuresEnLabel}
                    </label>
                    <Textarea
                      dir="ltr"
                      placeholder={f.featuresEnPlaceholder}
                      value={formState.featuresEnText}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          featuresEnText: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.featuresArLabel}
                    </label>
                    <Textarea
                      dir="rtl"
                      placeholder={f.featuresArPlaceholder}
                      value={formState.featuresArText}
                      onChange={(e) =>
                        setFormState((p) => ({
                          ...p,
                          featuresArText: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                {/* Thumbnail URL + Direct Upload */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.thumbnailLabel}
                    </label>
                    <div className="flex gap-2">
                      <Input
                        dir="ltr"
                        placeholder={f.thumbnailPlaceholder}
                        value={formState.thumbnail}
                        onChange={(e) => {
                          clearFieldError("thumbnail");
                          setFormState((p) => ({
                            ...p,
                            thumbnail: e.target.value,
                          }));
                        }}
                        className={
                          fieldErrors.thumbnail
                            ? "border-rose-500/70"
                            : undefined
                        }
                      />
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={uploadingImage}
                        onClick={() => fileInputRef.current?.click()}
                        title={f.uploadImageTitle}
                      >
                        <Upload className="h-4 w-4" />
                      </Button>
                    </div>
                    <FieldError message={fieldErrors.thumbnail} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-nc-muted">
                      {f.liveUrlLabel}
                    </label>
                    <Input
                      type="text"
                      dir="ltr"
                      value={formState.liveUrl}
                      onChange={(e) => {
                        clearFieldError("liveUrl");
                        setFormState((p) => ({ ...p, liveUrl: e.target.value }));
                      }}
                      placeholder={f.liveUrlPlaceholder}
                      className={
                        fieldErrors.liveUrl ? "border-rose-500/70" : undefined
                      }
                    />
                    <FieldError message={fieldErrors.liveUrl} />
                  </div>
                </div>

                {/* Technologies Selection */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-nc-muted">
                    {f.technologiesLabel}
                  </label>
                  <div className="flex max-h-36 flex-wrap gap-2 overflow-y-auto rounded-xl border border-nc-border bg-nc-midnight p-3">
                    {technologies.map((tech) => {
                      const active = formState.technologyIds.includes(tech.id);
                      return (
                        <button
                          key={tech.id}
                          type="button"
                          onClick={() => toggleTech(tech.id)}
                          className={cn(
                            "rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer",
                            active
                              ? "border-nc-violet bg-nc-violet/20 text-white"
                              : "border-nc-border bg-nc-surface text-nc-muted"
                          )}
                        >
                          {tech.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {isAdmin ? (
                  <div className="flex flex-wrap items-center gap-6 rounded-xl border border-nc-border bg-nc-midnight p-4">
                    <label className="flex items-center gap-2 text-xs font-medium text-white">
                      <span>{f.statusLabel}</span>
                      <select
                        value={formState.status}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            status: e.target.value as "DRAFT" | "PUBLISHED",
                          }))
                        }
                        className="rounded-md border border-nc-border bg-nc-surface px-2.5 py-1 text-xs text-white"
                      >
                        <option value="DRAFT">{f.statusDraft}</option>
                        <option value="PUBLISHED">{f.statusPublished}</option>
                      </select>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-medium text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formState.isFeatured}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            isFeatured: e.target.checked,
                          }))
                        }
                      />
                      <span>{f.featuredOnHome}</span>
                    </label>
                  </div>
                ) : null}

                <div className="flex items-center justify-end gap-3 border-t border-nc-border pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setModalOpen(false)}
                  >
                    {t.cancel}
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending
                      ? t.saving
                      : isAdmin
                        ? t.saveProject
                        : t.saveDraft}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
