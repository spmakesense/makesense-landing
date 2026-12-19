"use client";

import { useEffect } from "react";
import { partOf } from "@/lib/calculator/parts";
import { useCalculator } from "@/lib/calculator/store";
import { ChapterPart } from "../ui";
import { ApartmentsSection } from "./ApartmentsSection";
import { GuideSection } from "./GuideSection";
import { MortgageSection } from "./MortgageSection";
import { PartNext, PartTabs } from "./PartTabs";
import { PriceSection } from "./PriceSection";
import { ProjectSection } from "./ProjectSection";
import { RentalSection } from "./RentalSection";
import { ReportPicker } from "./ReportPicker";
import { NotesSection, ReportSection } from "./ReportSection";
import { ScheduleSection } from "./ScheduleSection";
import { SetupWizard } from "./SetupWizard";

/**
 * The calculator in two parts. Part 1: setup and data entry. Part 2: the report's data (results, guide, report).
 * Only one part is rendered at a time; a link to a chapter of the other part switches parts (see SectionLink).
 */
export function CalculatorParts() {
  const part = useCalculator((s) => s.part);
  const setPart = useCalculator((s) => s.setPart);
  const view = useCalculator((s) => s.setupView);
  const setView = useCalculator((s) => s.setSetupView);

  // Deep links: #results or the id of a results chapter opens part 2.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    const p = id ? partOf(id) : null;
    if (p && p !== useCalculator.getState().part) {
      setPart(p);
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id === p ? "parts" : id)?.scrollIntoView()));
    }
  }, [setPart]);

  return (
    <>
      <PartTabs />
      {part === "setup" ? (
        <ChapterPart.Provider value="1">
        {view === "wizard" ? (
          <div data-part-body="setup">
            <SetupWizard />
          </div>
        ) : (
        <div data-part-body="setup">
          <div className="no-print mx-auto max-w-[1200px] px-4 pt-6 md:px-8">
            <button type="button" onClick={() => setView("wizard")} className="inline-flex min-h-11 items-center rounded-full border border-brand/40 px-5 font-semibold text-brand hover:bg-cyan-light">
              חזרה לשאלון: שאלה אחת בכל פעם
            </button>
          </div>
          <ReportPicker />
          <ProjectSection />
          <ApartmentsSection />
          <MortgageSection part="setup" />
          <ScheduleSection part="setup" />
          <RentalSection part="setup" />
          <NotesSection />
          <PartNext to="results" />
        </div>
        )}
        </ChapterPart.Provider>
      ) : (
        <ChapterPart.Provider value="2">
        <div data-part-body="results">
          <PriceSection />
          <MortgageSection part="results" />
          <ScheduleSection part="results" />
          <RentalSection part="results" />
          <GuideSection />
          <ReportSection />
          <PartNext to="setup" />
        </div>
        </ChapterPart.Provider>
      )}
    </>
  );
}
