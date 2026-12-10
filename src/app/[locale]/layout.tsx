import type { Metadata } from "next";
import { Space_Grotesk, Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Toaster } from "sonner";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { siteConfig } from "@/config/site";
import { routing } from "@/i18n/routing";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === "ar";

  const title = isAr
    ? "North Code | بوصلتك للنمو الرقمي — حلول رقمية وبناء مواقع احترافية"
    : "North Code | Your Digital North Star — Digital Solutions & Web Development";
  const description = isAr
    ? "استوديو North Code بقيادة يوسف العجيل لتصميم وتطوير المتاجر الإلكترونية، منصات SaaS، وأنظمة الأعمال لعملاء مصر والخليج."
    : "North Code by Youssef El-Ogail — High-converting e-commerce storefronts, SaaS platforms, and custom web systems for Egypt & GCC.";

  return {
    metadataBase: new URL(siteConfig.brand.url),
    title: {
      default: title,
      template: "%s | North Code",
    },
    description,
    openGraph: {
      title,
      description,
      url: `${siteConfig.brand.url}/${locale}`,
      siteName: siteConfig.brand.nameEn,
      locale: isAr ? "ar_EG" : "en_US",
      type: "website",
      images: [
        {
          url: siteConfig.brand.ogImage,
          width: 1200,
          height: 630,
          alt: "North Code — Digital Solutions & Web Development",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [siteConfig.brand.ogImage],
    },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ar: "/ar",
        en: "/en",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${spaceGrotesk.variable} ${inter.variable} ${ibmPlexArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-nc-midnight text-white antialiased selection:bg-nc-violet/30 selection:text-white">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <NuqsAdapter>
            <SmoothScrollProvider>
              {children}
              <Toaster
                position={dir === "rtl" ? "bottom-left" : "bottom-right"}
                theme="dark"
                richColors
              />
            </SmoothScrollProvider>
          </NuqsAdapter>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
