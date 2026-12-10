import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DirectChannels } from "@/components/contact/DirectChannels";
import { SmartLeadForm } from "@/components/contact/SmartLeadForm";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/types/portfolio";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ContactPage" });
  return {
    title: t("title"),
    description: t("subtitle"),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;
  const t = await getTranslations({ locale, namespace: "ContactPage" });

  return (
    <div className="flex min-h-screen flex-col bg-nc-midnight">
      <Navbar />
      <main className="relative flex-1 bg-nc-grid py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 max-w-2xl">
            <Badge className="mb-4">{t("eyebrow")}</Badge>
            <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
              {t("title")}
            </h1>
            <p className="mt-4 text-base text-nc-muted sm:text-lg">
              {t("subtitle")}
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Suspense
                fallback={
                  <div className="h-[540px] animate-pulse rounded-2xl border border-nc-border bg-nc-surface" />
                }
              >
                <SmartLeadForm locale={typedLocale} />
              </Suspense>
            </div>

            <div className="lg:col-span-5">
              <DirectChannels locale={typedLocale} />
            </div>
          </div>
        </div>
      </main>
      <Footer locale={typedLocale} />
      <FloatingWhatsApp />
    </div>
  );
}
