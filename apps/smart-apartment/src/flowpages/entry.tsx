import { createRoot } from "react-dom/client";
import { ApartmentsSection } from "@/components/calculator/ApartmentsSection";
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
import { StoreHydrator } from "@/components/calculator/StoreHydrator";
import { ASSET } from "@/lib/assets";

/**
 * FlowPages single-file build of /calculator (scripts/build-flowpages.mjs).
 * The same components and engine as the app. The consultation section is static HTML in the template
 * (a plain <form> that FlowPages turns into a lead), so it sits between the two React roots.
 * Calculator inputs stay in this browser; nothing from the calculator is sent with the lead form.
 */
function Calculator() {
  return (
    <>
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
      </main>
    </>
  );
}

// The static consultation section shows the advisor photo from the bundle (no external image host).
document.querySelectorAll<HTMLImageElement>("img[data-fp-portrait]").forEach((img) => (img.src = ASSET.portrait));

createRoot(document.getElementById("fp-app")!).render(<Calculator />);
createRoot(document.getElementById("fp-footer")!).render(<SiteFooter />);
