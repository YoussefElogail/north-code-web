"use client";

import { useMemo, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Cpu,
  Globe,
  ShoppingBag,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { submitInquiryAction } from "@/actions/inquiry";
import { RecaptchaWidget } from "@/components/contact/RecaptchaWidget";
import { WhatsAppIcon } from "@/components/icons/BrandIcons";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  BUDGET_RANGE_OPTIONS,
  createInquirySchema,
  PROJECT_TYPE_OPTIONS,
  PROJECT_TYPE_VALUES,
  type InquiryFormValues,
  type ProjectTypeValue,
} from "@/lib/validations/inquiry";
import type { InquirySource, Locale } from "@/types/portfolio";

const TYPE_ICONS: Record<ProjectTypeValue, typeof ShoppingBag> = {
  ecommerce: ShoppingBag,
  "saas-erp": Cpu,
  corporate: Globe,
  hiring: Briefcase,
};

function resolveInitialType(param: string | null): ProjectTypeValue {
  if (
    param &&
    (PROJECT_TYPE_VALUES as readonly string[]).includes(param)
  ) {
    return param as ProjectTypeValue;
  }
  return "ecommerce";
}

export function SmartLeadForm({ locale }: { locale: Locale }) {
  const searchParams = useSearchParams();
  const initialType = resolveInitialType(searchParams.get("type"));
  const relatedProject = searchParams.get("project") ?? "";

  const t = useTranslations("ContactPage");
  const [isPending, startTransition] = useTransition();
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [recaptchaError, setRecaptchaError] = useState("");
  const [recaptchaResetKey, setRecaptchaResetKey] = useState(0);
  const [submittedResult, setSubmittedResult] = useState<{
    referenceCode: string;
    source: InquirySource;
    whatsappUrl: string;
    clientEmailSent: boolean;
  } | null>(null);

  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;
  const localizedSchema = useMemo(() => createInquirySchema(locale), [locale]);

  const form = useForm<InquiryFormValues>({
    resolver: zodResolver(localizedSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      companyName: "",
      projectType: initialType,
      budgetRange: BUDGET_RANGE_OPTIONS[1]?.value ?? "$1,000 - $3,000",
      message: "",
      relatedProjectSlug: relatedProject,
      locale,
      website: "",
    },
  });

  const selectedType = form.watch("projectType");
  const selectedBudget = form.watch("budgetRange");

  const hasRecaptchaKey = Boolean(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY);

  const onSubmit = form.handleSubmit((values) => {
    if (hasRecaptchaKey && !recaptchaToken) {
      const msg =
        locale === "ar"
          ? "يرجى تأكيد أنك لست برنامج روبوت أولاً."
          : "Please complete the reCAPTCHA verification first.";
      setRecaptchaError(msg);
      toast.error(msg);
      return;
    }

    setRecaptchaError("");
    startTransition(async () => {
      const response = await submitInquiryAction({
        ...values,
        locale,
        recaptchaToken,
      });

      if (!response.ok) {
        setRecaptchaResetKey((prev) => prev + 1);
        toast.error(response.error);
        return;
      }

      setSubmittedResult({
        referenceCode: response.referenceCode,
        source: response.source,
        whatsappUrl: response.whatsappUrl,
        clientEmailSent: response.clientEmailSent,
      });

      toast.success(
        locale === "ar"
          ? `تم استلام طلبك بنجاح (${response.referenceCode})`
          : `Brief submitted successfully (${response.referenceCode})`
      );
    });
  });

  if (submittedResult) {
    return (
      <SpotlightCard highlighted>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center px-6 py-12 text-center sm:px-10"
        >
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
            <CheckCircle2 className="h-7 w-7" />
          </div>

          <Badge variant="emerald" className="mb-3">
            {t("successEyebrow")}
          </Badge>

          <p className="text-sm font-medium text-nc-muted">{t("successTitle")}</p>
          <div className="mt-2 rounded-xl border border-nc-violet/50 bg-nc-midnight px-6 py-3 font-mono text-2xl font-bold tracking-widest text-white shadow-[0_0_20px_rgba(139,92,246,0.25)]">
            {submittedResult.referenceCode}
          </div>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-nc-muted">
            {t("successSubtitle")}
          </p>

          {submittedResult.clientEmailSent ? (
            <p className="mt-2 text-xs font-medium text-emerald-300">
              {locale === "ar"
                ? "✓ تم إرسال نسخة تأكيد برقم المتابعة إلى بريدك الإلكتروني."
                : "✓ A confirmation copy with your Reference ID was sent to your email."}
            </p>
          ) : null}

          <div className="mt-8 flex w-full max-w-md flex-col gap-3">
            <a
              href={submittedResult.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" className="w-full gap-2">
                <WhatsAppIcon className="h-4 w-4 text-emerald-200" />
                <span>{t("continueWhatsapp")}</span>
              </Button>
            </a>

            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSubmittedResult(null);
                setRecaptchaToken("");
                setRecaptchaError("");
                setRecaptchaResetKey((prev) => prev + 1);
                form.reset({
                  ...form.getValues(),
                  name: "",
                  phone: "",
                  email: "",
                  companyName: "",
                  message: "",
                  website: "",
                });
              }}
            >
              {t("submitAnother")}
            </Button>
          </div>
        </motion.div>
      </SpotlightCard>
    );
  }

  return (
    <SpotlightCard highlighted>
      <form onSubmit={onSubmit} className="space-y-7 p-6 sm:p-8" noValidate>
        {/* Honeypot anti-spam trap (hidden from real users) */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="website-field">Website</label>
          <input
            id="website-field"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...form.register("website")}
          />
        </div>

        {/* Step 01: Interactive Project Type Selector */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-xs font-semibold tracking-wider text-nc-lavender uppercase">
              {t("stepType")}
            </span>
            <span className="text-xs text-nc-muted">{t("stepTypeHint")}</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {PROJECT_TYPE_OPTIONS.map((option) => {
              const Icon = TYPE_ICONS[option.value];
              const isSelected = selectedType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    form.setValue("projectType", option.value, {
                      shouldValidate: true,
                    })
                  }
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-4 py-3.5 text-start transition-all cursor-pointer",
                    isSelected
                      ? "border-nc-violet bg-nc-midnight shadow-[0_0_16px_rgba(139,92,246,0.22)]"
                      : "border-nc-border bg-nc-midnight/70 hover:border-nc-lavender/40"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isSelected ? "text-nc-lavender" : "text-nc-muted"
                      )}
                    />
                    <span className="text-sm font-medium text-white">
                      {locale === "ar" ? option.labelAr : option.labelEn}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full transition-colors",
                      isSelected ? "bg-nc-violet" : "bg-nc-border"
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 02: Budget Pill Selector */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-xs font-semibold tracking-wider text-nc-lavender uppercase">
              {t("stepBudget")}
            </span>
            <span className="text-xs text-nc-muted">{t("stepBudgetHint")}</span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {BUDGET_RANGE_OPTIONS.map((option) => {
              const isSelected = selectedBudget === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => form.setValue("budgetRange", option.value)}
                  className={cn(
                    "rounded-xl border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer sm:text-sm",
                    isSelected
                      ? "border-nc-violet bg-nc-violet/15 text-white shadow-[0_0_12px_rgba(139,92,246,0.2)]"
                      : "border-nc-border bg-nc-midnight text-nc-muted hover:border-nc-lavender/40 hover:text-white"
                  )}
                >
                  {locale === "ar" ? option.labelAr : option.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 03: Contact & Project Brief Fields */}
        <div className="space-y-4">
          <span className="block font-mono text-xs font-semibold tracking-wider text-nc-lavender uppercase">
            {t("stepDetails")}
          </span>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lead-name"
                className="mb-1.5 block text-xs font-medium text-nc-muted"
              >
                {t("nameLabel")} *
              </label>
              <Input
                id="lead-name"
                placeholder={t("namePlaceholder")}
                {...form.register("name")}
              />
              {form.formState.errors.name ? (
                <p className="mt-1 text-xs text-rose-400">
                  {form.formState.errors.name.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="lead-phone"
                className="mb-1.5 block text-xs font-medium text-nc-muted"
              >
                {t("phoneLabel")} *
              </label>
              <Input
                id="lead-phone"
                type="tel"
                dir="ltr"
                placeholder={t("phonePlaceholder")}
                {...form.register("phone")}
              />
              {form.formState.errors.phone ? (
                <p className="mt-1 text-xs text-rose-400">
                  {form.formState.errors.phone.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="lead-email"
                className="mb-1.5 block text-xs font-medium text-nc-muted"
              >
                {t("emailLabel")}
              </label>
              <Input
                id="lead-email"
                type="email"
                dir="ltr"
                placeholder={t("emailPlaceholder")}
                {...form.register("email")}
              />
              {form.formState.errors.email ? (
                <p className="mt-1 text-xs text-rose-400">
                  {form.formState.errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="lead-company"
                className="mb-1.5 block text-xs font-medium text-nc-muted"
              >
                {t("companyLabel")}
              </label>
              <Input
                id="lead-company"
                placeholder={t("companyPlaceholder")}
                {...form.register("companyName")}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="lead-message"
              className="mb-1.5 block text-xs font-medium text-nc-muted"
            >
              {t("messageLabel")} *
            </label>
            <Textarea
              id="lead-message"
              placeholder={t("messagePlaceholder")}
              {...form.register("message")}
            />
            {form.formState.errors.message ? (
              <p className="mt-1 text-xs text-rose-400">
                {form.formState.errors.message.message}
              </p>
            ) : null}
          </div>
        </div>

        {hasRecaptchaKey ? (
          <div>
            <RecaptchaWidget
              locale={locale}
              resetKey={recaptchaResetKey}
              onTokenChange={(token) => {
                setRecaptchaToken(token);
                if (token) setRecaptchaError("");
              }}
            />
            {recaptchaError ? (
              <p className="mt-1.5 text-xs text-rose-400">{recaptchaError}</p>
            ) : null}
          </div>
        ) : null}

        <div className="space-y-3 pt-1">
          <Button
            type="submit"
            size="lg"
            disabled={isPending}
            className="w-full gap-2"
          >
            <span>{isPending ? t("submitting") : t("submitButton")}</span>
            <ArrowIcon className="h-4 w-4" />
          </Button>
          <p className="text-center text-xs text-nc-muted">{t("submitNote")}</p>
        </div>
      </form>
    </SpotlightCard>
  );
}
