"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { PARTS } from "@/lib/calculator/parts";
import { useCalculator } from "@/lib/calculator/store";
import { goToSection } from "./SectionLink";

/** The two parts of the page as two large steps: 1 data entry, 2 the report's data. */
export function PartTabs() {
  const part = useCalculator((s) => s.part);
  return (
    <nav id="parts" aria-label="חלקי המחשבון" className="no-print scroll-mt-28 pt-8 md:pt-12" data-testid="part-tabs">
      <ol className="mx-auto grid max-w-[1200px] grid-cols-2 gap-2 px-4 md:gap-4 md:px-8">
        {PARTS.map((p) => {
          const on = p.id === part;
          return (
            <li key={p.id}>
              <button
                type="button"
                aria-current={on ? "step" : undefined}
                onClick={() => goToSection(p.id)}
                data-part={p.id}
                className={`flex h-full w-full flex-col items-start gap-1 rounded-[14px] border-2 p-3 text-start transition-colors duration-150 md:p-5 ${
                  on ? "border-brand bg-brand-deep text-white shadow-raised" : "border-line bg-surface text-ink hover:border-brand/50"
                }`}
              >
                <span className={`text-[12.5px] font-semibold md:text-[13.5px] ${on ? "text-sky" : "text-ink-2"}`}>חלק {p.n}</span>
                <span className="text-[16px] font-extrabold leading-tight md:text-[21px]">{p.label}</span>
                <span className={`hidden text-[14px] md:block ${on ? "text-white/80" : "text-ink-2"}`}>{p.intro}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Large button at the end of a part that moves to the other part. */
export function PartNext({ to }: { to: "setup" | "results" }) {
  const toResults = to === "results";
  return (
    <div className="no-print mx-auto max-w-[1200px] scroll-mb-28 px-4 pb-12 md:px-8 lg:scroll-mb-0">
      <div className="flex flex-col items-start gap-3 rounded-[14px] border border-line/80 bg-surface p-5 shadow-soft md:flex-row md:items-center md:justify-between md:p-6">
        <div>
          <p className="text-[18px] font-extrabold text-brand-deep md:text-[20px]">{toResults ? "סיימתם להזין? עוברים לנתוני הדוח" : "רוצים לשנות נתון?"}</p>
          <p className="mt-1 text-[15px] text-ink-2">
            {toResults ? "המחירים, המשכנתה, לוח התשלומים והתשואה מחושבים לפי מה שהזנתם." : "חוזרים לחלק 1, משנים, והתוצאות מתעדכנות מיד."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => goToSection(to)}
          className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] bg-brand px-6 text-[17px] font-bold text-white transition-colors duration-150 hover:bg-brand-deep md:w-auto"
        >
          {toResults ? (
            <>
              לצפייה בנתוני הדוח
              <ArrowLeft aria-hidden className="size-5" />
            </>
          ) : (
            <>
              <ArrowRight aria-hidden className="size-5" />
              חזרה להזנת הפרטים
            </>
          )}
        </button>
      </div>
    </div>
  );
}
