"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, FileText, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ADMIN_DICT, type AdminLocale } from "@/lib/admin-i18n";
import type { ActiveCvSetting } from "@/lib/queries";

/**
 * ADMIN-ONLY CV PDF Manager.
 * Uploading a new PDF updates `SiteSetting` (`cv_url`, `cv_filename`) and
 * immediately refreshes the Download CV button on `/[locale]/engineering`.
 */
export function CvManager({
  initialCv,
  locale,
}: {
  initialCv: ActiveCvSetting;
  locale: AdminLocale;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [cv, setCv] = useState(initialCv);
  const [uploading, setUploading] = useState(false);

  const t = ADMIN_DICT[locale].cv;

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error(t.invalidPdf);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("kind", "cv");
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        ok: boolean;
        url?: string;
        filename?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.url) {
        toast.error(data.error ?? "Failed to upload CV.");
        return;
      }

      setCv({
        url: data.url,
        filename: data.filename ?? file.name,
        updatedAt: new Date().toISOString(),
      });
      toast.success(t.uploadSuccess);
      router.refresh();
    } catch {
      toast.error("Network error while uploading CV.");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-7">
        <Badge className="mb-3">{t.eyebrow}</Badge>
        <h2 className="font-display text-xl font-bold text-white">
          {t.uploadHeading}
        </h2>
        <p className="mt-2 text-sm text-nc-muted">{t.uploadDesc}</p>

        <div className="mt-6 rounded-2xl border border-dashed border-nc-violet/50 bg-nc-midnight p-8 text-center">
          <FileText className="mx-auto h-10 w-10 text-nc-lavender" />
          <p className="mt-3 text-sm font-medium text-white">{t.sizeHint}</p>
          <p className="mt-1 text-xs text-nc-muted">{t.storageHint}</p>

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="mt-5 gap-2"
          >
            <Upload className="h-4 w-4" />
            <span>{uploading ? t.uploadingBtn : t.selectBtn}</span>
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-5">
        <span className="font-mono text-xs font-semibold tracking-wider text-nc-lavender uppercase">
          {t.activeLabel}
        </span>
        <p className="mt-3 break-all font-medium text-white">{cv.filename}</p>
        <p className="mt-1 text-xs text-nc-muted">
          {cv.updatedAt
            ? `${t.lastUpdated} ${new Date(cv.updatedAt).toLocaleString(
                locale === "ar" ? "ar-EG" : "en-US"
              )}`
            : t.defaultPathHint}
        </p>

        <div
          dir="ltr"
          className="mt-5 rounded-xl border border-nc-border bg-nc-midnight p-3 font-mono text-xs break-all text-nc-muted"
        >
          {cv.url}
        </div>

        <a
          href="/api/cv/download"
          download="Youssef-El-Ogail-CV.pdf"
          className="mt-5 block"
        >
          <Button variant="secondary" className="w-full gap-2">
            <span>{t.previewBtn}</span>
            <ExternalLink className="h-4 w-4" />
          </Button>
        </a>
      </div>
    </div>
  );
}
