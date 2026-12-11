"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Lock } from "lucide-react";
import { toast } from "sonner";
import { AdminLangSwitcher } from "@/components/admin/AdminLangSwitcher";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ADMIN_DICT, type AdminLocale } from "@/lib/admin-i18n";
import {
  createLoginSchema,
  extractZodFieldErrors,
} from "@/lib/validations/admin";

export function AdminLoginForm({
  dbConfigured,
  locale,
}: {
  dbConfigured: boolean;
  locale: AdminLocale;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const t = ADMIN_DICT[locale].login;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const parsed = createLoginSchema(locale).safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      toast.error(t.fixErrorsToast);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !data.ok) {
        toast.error(data.error ?? t.loginFailed);
        return;
      }

      toast.success(t.successToast);
      router.push("/admin");
      router.refresh();
    } catch {
      toast.error(t.networkError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-nc-border bg-nc-surface p-8 shadow-[0_0_40px_rgba(124,58,237,0.18)]">
      <div className="mb-4 flex justify-end">
        <AdminLangSwitcher locale={locale} />
      </div>

      <div className="mb-6 flex flex-col items-center text-center">
        <BrandLogo size="md" />
        <h1 className="mt-5 font-display text-2xl font-bold text-white">
          {t.title}
        </h1>
        <p className="mt-1.5 text-sm text-nc-muted">{t.subtitle}</p>
      </div>

      {!dbConfigured ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold">{t.dbWarningTitle}</p>
            <p className="mt-1 text-amber-200/80">{t.dbWarningBody}</p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="mb-1.5 block text-xs font-medium text-nc-muted"
          >
            {t.emailLabel}
          </label>
          <Input
            id="admin-email"
            type="text"
            inputMode="email"
            dir="ltr"
            autoComplete="email"
            placeholder={t.emailPlaceholder}
            value={email}
            onChange={(e) => {
              setFieldErrors((p) => ({ ...p, email: "" }));
              setEmail(e.target.value);
            }}
            className={fieldErrors.email ? "border-rose-500/70" : undefined}
          />
          {fieldErrors.email ? (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.email}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block text-xs font-medium text-nc-muted"
          >
            {t.passwordLabel}
          </label>
          <Input
            id="admin-password"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => {
              setFieldErrors((p) => ({ ...p, password: "" }));
              setPassword(e.target.value);
            }}
            className={fieldErrors.password ? "border-rose-500/70" : undefined}
          />
          {fieldErrors.password ? (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.password}</p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading || !dbConfigured}
          className="mt-2 w-full gap-2"
        >
          <Lock className="h-4 w-4" />
          <span>{loading ? t.signingIn : t.signIn}</span>
        </Button>
      </form>
    </div>
  );
}
