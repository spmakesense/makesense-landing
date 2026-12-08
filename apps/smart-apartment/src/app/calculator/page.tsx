import type { Metadata } from "next";
import { ApartmentsSection } from "@/components/calculator/ApartmentsSection";
import { ConsultSection } from "@/components/calculator/ConsultSection";
import { SiteFooter } from "@/components/calculator/Footer";
import { GuideSection } from "@/components/calculator/GuideSection";
import { SiteHeader } from "@/components/calculator/Header";
import { Hero } from "@/components/calculator/Hero";
import { MortgageSection } from "@/components/calculator/MortgageSection";
import { ReportPicker } from "@/components/calculator/ReportPicker";
import { ScheduleSection } from "@/components/calculator/ScheduleSection";
import { PriceSection } from "@/components/calculator/PriceSection";
import { ProjectSection } from "@/components/calculator/ProjectSection";
import { RentalSection } from "@/components/calculator/RentalSection";
import { ReportSection } from "@/components/calculator/ReportSection";
import { MobileSummaryBar } from "@/components/calculator/MobileSummaryBar";
import { StoreHydrator } from "@/components/calculator/StoreHydrator";

export const metadata: Metadata = {
  title: "מחשבון לזוכי הגרלות דיור | בוחרים דירה נכון — MAKE SENSE",
};

export default function CalculatorPage() {
  return (
    <>
      <a href="#project" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-[8px] focus:bg-white focus:px-4 focus:py-2 focus:text-brand">
        דילוג למחשבון
      </a>
      <StoreHydrator />
      <SiteHeader />
      <main>
        <Hero />
        <ReportPicker />
        <ProjectSection />
        <ApartmentsSection />
        <PriceSection />
        <MortgageSection />
        <ScheduleSection />
        <RentalSection />
        <GuideSection />
        <ReportSection />
        <ConsultSection />
      </main>
      <MobileSummaryBar />
      <SiteFooter />
    </>
  );
}
