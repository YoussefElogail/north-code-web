"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  createTestimonialAction,
  deleteTestimonialAction,
  toggleTestimonialVisibilityAction,
} from "@/actions/admin/testimonials";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_DICT, type AdminLocale } from "@/lib/admin-i18n";
import type { TestimonialDTO } from "@/types/portfolio";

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
  const [isPending, startTransition] = useTransition();

  const [clientName, setClientName] = useState("");
  const [roleEn, setRoleEn] = useState("");
  const [roleAr, setRoleAr] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [contentAr, setContentAr] = useState("");
  const [projectId, setProjectId] = useState("");

  const t = ADMIN_DICT[locale].testimonials;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createTestimonialAction({
        clientName,
        roleEn,
        roleAr,
        contentEn,
        contentAr,
        projectId,
        isVisible: true,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(locale === "ar" ? "تمت إضافة التقييم" : "Testimonial added");
      setClientName("");
      setRoleEn("");
      setRoleAr("");
      setContentEn("");
      setContentAr("");
      setProjectId("");
      router.refresh();
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-5"
      >
        <h2 className="font-display text-lg font-bold text-white">
          {t.addTitle}
        </h2>
        <Input
          required
          placeholder={locale === "ar" ? "اسم العميل" : "Client Full Name"}
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            required
            placeholder="Role (EN)"
            value={roleEn}
            onChange={(e) => setRoleEn(e.target.value)}
          />
          <Input
            required
            dir="rtl"
            placeholder="المسمى الوظيفي (عربي)"
            value={roleAr}
            onChange={(e) => setRoleAr(e.target.value)}
          />
        </div>
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="flex h-11 w-full rounded-lg border border-nc-border bg-nc-midnight px-3 text-sm text-white"
        >
          <option value="">
            {locale === "ar" ? "مشروع مرتبط (اختياري)" : "Linked Project (Optional)"}
          </option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.titleEn}
            </option>
          ))}
        </select>
        <Textarea
          required
          placeholder="Client Quote (EN)"
          value={contentEn}
          onChange={(e) => setContentEn(e.target.value)}
        />
        <Textarea
          required
          dir="rtl"
          placeholder="رأي العميل (عربي)"
          value={contentAr}
          onChange={(e) => setContentAr(e.target.value)}
        />
        <Button type="submit" disabled={isPending} className="w-full gap-2">
          <Plus className="h-4 w-4" />
          <span>{t.saveBtn}</span>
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
                <div>
                  <p className="font-semibold text-white">{item.clientName}</p>
                  <p className="text-xs text-nc-lavender">
                    {item.roleEn} • {item.roleAr}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={item.isVisible ? "emerald" : "amber"}>
                    {item.isVisible ? t.visible : t.hidden}
                  </Badge>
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
              <p className="mt-3 text-sm text-nc-muted">{item.contentEn}</p>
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
