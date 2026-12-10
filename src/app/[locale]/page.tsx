import { setRequestLocale } from "next-intl/server";
import { ContactCtaBanner } from "@/components/home/ContactCtaBanner";
import { FeaturedWorkSection } from "@/components/home/FeaturedWorkSection";
import { HeroSection } from "@/components/home/HeroSection";
import { MetricsBar } from "@/components/home/MetricsBar";
import { ProcessSection } from "@/components/home/ProcessSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { TrustSection } from "@/components/home/TrustSection";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import {
  getFeaturedAgencyProjects,
  getVisibleTestimonials,
} from "@/lib/queries";
import type { Locale } from "@/types/portfolio";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as Locale;

  const [featuredProjects, testimonials] = await Promise.all([
    getFeaturedAgencyProjects(),
    getVisibleTestimonials(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-nc-midnight">
      <Navbar />
      <main className="flex-1">
        <HeroSection locale={typedLocale} />
        <MetricsBar locale={typedLocale} />
        <ServicesSection locale={typedLocale} />
        <FeaturedWorkSection locale={typedLocale} projects={featuredProjects} />
        <ProcessSection locale={typedLocale} />
        <TrustSection locale={typedLocale} testimonials={testimonials} />
        <ContactCtaBanner locale={typedLocale} />
      </main>
      <Footer locale={typedLocale} />
      <FloatingWhatsApp />
    </div>
  );
}
