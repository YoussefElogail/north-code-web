"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, Eye, EyeOff, Plus, Trash2, Upload, User, X } from "lucide-react";
import { toast } from "sonner";
import {
  createTestimonialAction,
  deleteTestimonialAction,
  toggleTestimonialVisibilityAction,
  updateTestimonialAvatarAction,
} from "@/actions/admin/testimonials";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_DICT, type AdminLocale } from "@/lib/admin-i18n";
import { cn } from "@/lib/utils";
import {
  createTestimonialSchema,
  extractZodFieldErrors,
} from "@/lib/validations/admin";
import type { TestimonialDTO } from "@/types/portfolio";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const [first = "", second = ""] = parts;
  if (!first) return "NC";
  if (!second) return first.slice(0, 2).toUpperCase();
  return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
}

function AdminAvatarThumb({
  name,
  avatar,
}: {
  name: string;
  avatar: string | null;
}) {
  const [failed, setFailed] = useState(false);

  if (avatar && !failed) {
    return (
      <img
        src={avatar}
        alt={name}
        onError={() => setFailed(true)}
        className="h-11 w-11 shrink-0 rounded-full border border-nc-border object-cover"
      />
    );
  }

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-nc-violet/40 bg-gradient-to-br from-nc-indigo/30 to-nc-violet/30 text-xs font-bold text-white">
      {getInitials(name)}
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-rose-400">{message}</p>;
}

export function TestimonialsManager({
  testimonials,
  projects,
  locale,
}: {
  testimonials: TestimonialDTO[];
  projects: Array<{ id: string; titleEn: string }>;
  locale: AdminLocale;
}) {
  const router = useRouter();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const cardUploadInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  const [clientName, setClientName] = useState("");
  const [roleEn, setRoleEn] = useState("");
  const [roleAr, setRoleAr] = useState("");
  const [avatar, setAvatar] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [contentAr, setContentAr] = useState("");
  const [projectId, setProjectId] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [updatingCardId, setUpdatingCardId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const t = ADMIN_DICT[locale].testimonials;

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const uploadImageFile = async (file: File): Promise<string | null> => {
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
      toast.error(json.error ?? t.avatarUploadFailed);
      return null;
    }
    return json.url;
  };

  const handleFormAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      const url = await uploadImageFile(file);
      if (url) {
        setAvatar(url);
        clearFieldError("avatar");
        toast.success(t.avatarUploadedToast);
      }
    } catch {
      toast.error(t.avatarUploadFailed);
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleCardAvatarSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    const targetId = updatingCardId;
    if (!file || !targetId) return;

    setUploadingAvatar(true);
    try {
      const url = await uploadImageFile(file);
      if (!url) return;

      const res = await updateTestimonialAvatarAction(targetId, url);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(t.avatarUpdatedToast);
      router.refresh();
    } catch {
      toast.error(t.avatarUploadFailed);
    } finally {
      setUploadingAvatar(false);
      setUpdatingCardId(null);
      if (cardUploadInputRef.current) cardUploadInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      clientName,
      roleEn,
      roleAr,
      avatar,
      projectId,
      contentEn,
      contentAr,
      isVisible: true,
    };

    const parsed = createTestimonialSchema(locale).safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      toast.error(t.fixErrorsToast);
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      const res = await createTestimonialAction(payload);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(t.addedToast);
      setClientName("");
      setRoleEn("");
      setRoleAr("");
      setAvatar("");
      setContentEn("");
      setContentAr("");
      setProjectId("");
      router.refresh();
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <input
        ref={cardUploadInputRef}
        type="file"
        accept="image/*"
        onChange={handleCardAvatarSelected}
        className="hidden"
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-5"
      >
        <h2 className="font-display text-lg font-bold text-white">
          {t.addTitle}
        </h2>

        <div>
          <label className="mb-1 block text-xs font-medium text-nc-muted">
            {t.clientNameLabel}
          </label>
          <Input
            placeholder={t.clientNamePlaceholder}
            value={clientName}
            onChange={(e) => {
              clearFieldError("clientName");
              setClientName(e.target.value);
            }}
            className={
              fieldErrors.clientName ? "border-rose-500/70" : undefined
            }
          />
          <FieldError message={fieldErrors.clientName} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-nc-muted">
              {t.roleEnLabel}
            </label>
            <Input
              dir="ltr"
              placeholder={t.roleEnPlaceholder}
              value={roleEn}
              onChange={(e) => {
                clearFieldError("roleEn");
                setRoleEn(e.target.value);
              }}
              className={fieldErrors.roleEn ? "border-rose-500/70" : undefined}
            />
            <FieldError message={fieldErrors.roleEn} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-nc-muted">
              {t.roleArLabel}
            </label>
            <Input
              dir="rtl"
              placeholder={t.roleArPlaceholder}
              value={roleAr}
              onChange={(e) => {
                clearFieldError("roleAr");
                setRoleAr(e.target.value);
              }}
              className={fieldErrors.roleAr ? "border-rose-500/70" : undefined}
            />
            <FieldError message={fieldErrors.roleAr} />
          </div>
        </div>

        {/* Client Photo / Avatar Upload + URL */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-nc-muted">
            {t.avatarLabel}
          </label>
          <div className="flex items-center gap-3">
            {avatar ? (
              <img
                src={avatar}
                alt={clientName || "Avatar preview"}
                className="h-11 w-11 shrink-0 rounded-full border border-nc-violet/50 object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-nc-border bg-nc-midnight text-nc-muted">
                <User className="h-5 w-5" />
              </div>
            )}

            <div className="flex flex-1 items-center gap-2">
              <Input
                dir="ltr"
                placeholder={t.avatarPlaceholder}
                value={avatar}
                onChange={(e) => {
                  clearFieldError("avatar");
                  setAvatar(e.target.value);
                }}
                className={cn(
                  fieldErrors.avatar && "border-rose-500/70"
                )}
              />
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleFormAvatarUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                disabled={uploadingAvatar}
                onClick={() => avatarInputRef.current?.click()}
                title={t.avatarUploadBtn}
              >
                <Upload className="h-4 w-4" />
              </Button>
              {avatar ? (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => setAvatar("")}
                  title={t.removePhotoTitle}
                >
                  <X className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
          </div>
          <p className="mt-1 text-[11px] text-nc-muted">{t.avatarHint}</p>
          <FieldError message={fieldErrors.avatar} />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-nc-muted">
            {t.linkedProjectLabel}
          </label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="flex h-11 w-full rounded-lg border border-nc-border bg-nc-midnight px-3 text-sm text-white"
          >
            <option value="">{t.linkedProjectOptional}</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.titleEn}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-nc-muted">
            {t.contentEnLabel}
          </label>
          <Textarea
            dir="ltr"
            placeholder={t.contentEnPlaceholder}
            value={contentEn}
            onChange={(e) => {
              clearFieldError("contentEn");
              setContentEn(e.target.value);
            }}
            className={
              fieldErrors.contentEn ? "border-rose-500/70" : undefined
            }
          />
          <FieldError message={fieldErrors.contentEn} />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-nc-muted">
            {t.contentArLabel}
          </label>
          <Textarea
            dir="rtl"
            placeholder={t.contentArPlaceholder}
            value={contentAr}
            onChange={(e) => {
              clearFieldError("contentAr");
              setContentAr(e.target.value);
            }}
            className={
              fieldErrors.contentAr ? "border-rose-500/70" : undefined
            }
          />
          <FieldError message={fieldErrors.contentAr} />
        </div>

        <Button
          type="submit"
          disabled={isPending || uploadingAvatar}
          className="w-full gap-2"
        >
          <Plus className="h-4 w-4" />
          <span>{isPending ? t.saving : t.saveBtn}</span>
        </Button>
      </form>

      <div className="space-y-4 lg:col-span-7">
        {testimonials.length === 0 ? (
          <div className="rounded-2xl border border-nc-border bg-nc-surface p-8 text-center text-sm text-nc-muted">
            {t.empty}
          </div>
        ) : (
          testimonials.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-nc-border bg-nc-surface p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <AdminAvatarThumb
                    name={item.clientName}
                    avatar={item.avatar}
                  />
                  <div>
                    <p className="font-semibold text-white">
                      {item.clientName}
                    </p>
                    <p className="text-xs text-nc-lavender">
                      {item.roleEn} • {item.roleAr}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={item.isVisible ? "emerald" : "amber"}>
                    {item.isVisible ? t.visible : t.hidden}
                  </Badge>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    disabled={isPending || uploadingAvatar}
                    title={t.changePhotoTitle}
                    onClick={() => {
                      setUpdatingCardId(item.id);
                      cardUploadInputRef.current?.click();
                    }}
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await toggleTestimonialVisibilityAction(
                          item.id,
                          !item.isVisible
                        );
                        if (!res.ok) toast.error(res.error);
                        else router.refresh();
                      })
                    }
                  >
                    {item.isVisible ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await deleteTestimonialAction(item.id);
                        if (!res.ok) toast.error(res.error);
                        else router.refresh();
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p dir="ltr" className="mt-3 text-sm text-nc-muted">
                {item.contentEn}
              </p>
              <p dir="rtl" className="mt-2 text-sm text-white/85">
                {item.contentAr}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
