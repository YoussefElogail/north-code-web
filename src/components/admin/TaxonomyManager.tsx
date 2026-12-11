"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createCategoryAction,
  createTechCategoryAction,
  createTechnologyAction,
  deleteCategoryAction,
  deleteTechnologyAction,
} from "@/actions/admin/taxonomy";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ADMIN_DICT, type AdminLocale } from "@/lib/admin-i18n";
import {
  createCategorySchema,
  createTechCategorySchema,
  createTechnologySchema,
  extractZodFieldErrors,
} from "@/lib/validations/admin";
import type { CategoryDTO, TechCategoryDTO } from "@/types/portfolio";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-rose-400">{message}</p>;
}

export function TaxonomyManager({
  categories,
  techCategories,
  locale,
}: {
  categories: CategoryDTO[];
  techCategories: TechCategoryDTO[];
  locale: AdminLocale;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [catSlug, setCatSlug] = useState("");
  const [catNameEn, setCatNameEn] = useState("");
  const [catNameAr, setCatNameAr] = useState("");
  const [catErrors, setCatErrors] = useState<Record<string, string>>({});

  const [layerNameEn, setLayerNameEn] = useState("");
  const [layerNameAr, setLayerNameAr] = useState("");
  const [layerErrors, setLayerErrors] = useState<Record<string, string>>({});

  const [techName, setTechName] = useState("");
  const [techLayerId, setTechLayerId] = useState(techCategories[0]?.id ?? "");
  const [techErrors, setTechErrors] = useState<Record<string, string>>({});

  const t = ADMIN_DICT[locale].taxonomy;

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createCategorySchema(locale).safeParse({
      slug: catSlug,
      nameEn: catNameEn,
      nameAr: catNameAr,
    });
    if (!parsed.success) {
      setCatErrors(extractZodFieldErrors(parsed.error));
      toast.error(t.fixErrorsToast);
      return;
    }
    setCatErrors({});

    startTransition(async () => {
      const res = await createCategoryAction({
        slug: catSlug,
        nameEn: catNameEn,
        nameAr: catNameAr,
        order: categories.length + 1,
      });
      if (!res.ok) toast.error(res.error);
      else {
        toast.success(t.catCreatedToast);
        setCatSlug("");
        setCatNameEn("");
        setCatNameAr("");
        router.refresh();
      }
    });
  };

  const handleAddLayer = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createTechCategorySchema(locale).safeParse({
      nameEn: layerNameEn,
      nameAr: layerNameAr,
    });
    if (!parsed.success) {
      setLayerErrors(extractZodFieldErrors(parsed.error));
      toast.error(t.fixErrorsToast);
      return;
    }
    setLayerErrors({});

    startTransition(async () => {
      const res = await createTechCategoryAction({
        nameEn: layerNameEn,
        nameAr: layerNameAr,
        order: techCategories.length + 1,
      });
      if (!res.ok) toast.error(res.error);
      else {
        toast.success(t.layerCreatedToast);
        setLayerNameEn("");
        setLayerNameAr("");
        router.refresh();
      }
    });
  };

  const handleAddTech = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createTechnologySchema(locale).safeParse({
      name: techName,
      techCategoryId: techLayerId,
    });
    if (!parsed.success) {
      setTechErrors(extractZodFieldErrors(parsed.error));
      toast.error(t.fixErrorsToast);
      return;
    }
    setTechErrors({});

    startTransition(async () => {
      const res = await createTechnologyAction({
        name: techName,
        techCategoryId: techLayerId,
        isHighlighted: true,
      });
      if (!res.ok) toast.error(res.error);
      else {
        toast.success(t.techCreatedToast);
        setTechName("");
        router.refresh();
      }
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Project Categories */}
      <div className="space-y-5 rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-5">
        <h2 className="font-display text-lg font-bold text-white">
          {t.categoriesTitle}
        </h2>

        <form onSubmit={handleAddCategory} noValidate className="space-y-3">
          <div>
            <Input
              dir="ltr"
              placeholder={t.slugPlaceholder}
              value={catSlug}
              onChange={(e) => {
                setCatErrors((p) => ({ ...p, slug: "" }));
                setCatSlug(e.target.value);
              }}
              className={catErrors.slug ? "border-rose-500/70" : undefined}
            />
            <FieldError message={catErrors.slug} />
          </div>
          <div>
            <Input
              dir="ltr"
              placeholder={t.nameEnPlaceholder}
              value={catNameEn}
              onChange={(e) => {
                setCatErrors((p) => ({ ...p, nameEn: "" }));
                setCatNameEn(e.target.value);
              }}
              className={catErrors.nameEn ? "border-rose-500/70" : undefined}
            />
            <FieldError message={catErrors.nameEn} />
          </div>
          <div>
            <Input
              dir="rtl"
              placeholder={t.nameArPlaceholder}
              value={catNameAr}
              onChange={(e) => {
                setCatErrors((p) => ({ ...p, nameAr: "" }));
                setCatNameAr(e.target.value);
              }}
              className={catErrors.nameAr ? "border-rose-500/70" : undefined}
            />
            <FieldError message={catErrors.nameAr} />
          </div>
          <Button type="submit" disabled={isPending} className="w-full gap-2">
            <Plus className="h-4 w-4" />
            <span>{t.addCategory}</span>
          </Button>
        </form>

        <div className="space-y-2 border-t border-nc-border pt-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between rounded-xl border border-nc-border bg-nc-midnight px-3.5 py-2.5"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {cat.nameEn} • {cat.nameAr}
                </p>
                <p dir="ltr" className="font-mono text-[11px] text-nc-muted">
                  /{cat.slug}
                </p>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={isPending}
                onClick={() =>
                  startTransition(async () => {
                    const res = await deleteCategoryAction(cat.id);
                    if (!res.ok) toast.error(res.error);
                    else {
                      toast.success(t.deletedToast);
                      router.refresh();
                    }
                  })
                }
              >
                <Trash2 className="h-4 w-4 text-rose-400" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack Layers & Badges */}
      <div className="space-y-6 rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-7">
        <h2 className="font-display text-lg font-bold text-white">
          {t.stackTitle}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <form
            onSubmit={handleAddLayer}
            noValidate
            className="space-y-2.5 rounded-xl border border-nc-border bg-nc-midnight p-4"
          >
            <p className="text-xs font-semibold text-nc-lavender uppercase">
              {t.newLayerTitle}
            </p>
            <div>
              <Input
                dir="ltr"
                placeholder={t.layerEnPlaceholder}
                value={layerNameEn}
                onChange={(e) => {
                  setLayerErrors((p) => ({ ...p, nameEn: "" }));
                  setLayerNameEn(e.target.value);
                }}
                className={
                  layerErrors.nameEn ? "border-rose-500/70" : undefined
                }
              />
              <FieldError message={layerErrors.nameEn} />
            </div>
            <div>
              <Input
                dir="rtl"
                placeholder={t.layerArPlaceholder}
                value={layerNameAr}
                onChange={(e) => {
                  setLayerErrors((p) => ({ ...p, nameAr: "" }));
                  setLayerNameAr(e.target.value);
                }}
                className={
                  layerErrors.nameAr ? "border-rose-500/70" : undefined
                }
              />
              <FieldError message={layerErrors.nameAr} />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              className="w-full"
            >
              {t.addLayer}
            </Button>
          </form>

          <form
            onSubmit={handleAddTech}
            noValidate
            className="space-y-2.5 rounded-xl border border-nc-border bg-nc-midnight p-4"
          >
            <p className="text-xs font-semibold text-nc-lavender uppercase">
              {t.newTechTitle}
            </p>
            <div>
              <Input
                dir="ltr"
                placeholder={t.techNamePlaceholder}
                value={techName}
                onChange={(e) => {
                  setTechErrors((p) => ({ ...p, name: "" }));
                  setTechName(e.target.value);
                }}
                className={techErrors.name ? "border-rose-500/70" : undefined}
              />
              <FieldError message={techErrors.name} />
            </div>
            <div>
              <select
                value={techLayerId}
                onChange={(e) => {
                  setTechErrors((p) => ({ ...p, techCategoryId: "" }));
                  setTechLayerId(e.target.value);
                }}
                className="flex h-10 w-full rounded-lg border border-nc-border bg-nc-surface px-3 text-xs text-white"
              >
                {techCategories.map((layer) => (
                  <option key={layer.id} value={layer.id}>
                    {locale === "ar" ? layer.nameAr : layer.nameEn}
                  </option>
                ))}
              </select>
              <FieldError message={techErrors.techCategoryId} />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              className="w-full"
            >
              {t.addTech}
            </Button>
          </form>
        </div>

        <div className="space-y-4">
          {techCategories.map((layer) => (
            <div
              key={layer.id}
              className="rounded-xl border border-nc-border bg-nc-midnight p-4"
            >
              <p className="mb-3 text-sm font-semibold text-white">
                {layer.nameEn}{" "}
                <span className="text-xs text-nc-muted">({layer.nameAr})</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {layer.technologies.map((tech) => (
                  <Badge key={tech.id} variant="outline" className="gap-2 pe-1.5">
                    <span>{tech.name}</span>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          const res = await deleteTechnologyAction(tech.id);
                          if (!res.ok) toast.error(res.error);
                          else router.refresh();
                        })
                      }
                      className="text-nc-muted hover:text-rose-400 cursor-pointer"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
