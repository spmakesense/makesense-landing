import type { Metadata, Viewport } from "next";
import { CalculatorParts } from "@/components/calculator/CalculatorParts";
import { ConsultSection } from "@/components/calculator/ConsultSection";
import { SiteFooter } from "@/components/calculator/Footer";
import { SiteHeader } from "@/components/calculator/Header";
import { Hero } from "@/components/calculator/Hero";
import { MobileSummaryBar } from "@/components/calculator/MobileSummaryBar";
import { StoreHydrator } from "@/components/calculator/StoreHydrator";

export const viewport: Viewport = { themeColor: "#002a63" };

export const metadata: Metadata = {
  title: "מחשבון לזוכי הגרלות דיור | בוחרים דירה נכון — MAKE SENSE",
};

export default function CalculatorPage() {
  return (
    <div className="theme-public">
      <a href="#project" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-[8px] focus:bg-white focus:px-4 focus:py-2 focus:text-brand">
        דילוג למחשבון
      </a>
      <StoreHydrator />
      <SiteHeader />
      <main>
        <Hero />
        <CalculatorParts />
        <ConsultSection />
      </main>
      <MobileSummaryBar />
      <SiteFooter />
    </div>
  );
}
