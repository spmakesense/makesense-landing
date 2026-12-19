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
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        {/* A navy card with a two-step indicator: numbered circles joined by a line. */}
        <div className="relative rounded-[28px] bg-brand-deep px-3 py-5 text-white shadow-raised md:px-8 md:py-7">
          <p className="eyebrow text-center text-sky!">שני שלבים, דוח אחד</p>
          <span aria-hidden className="absolute inset-x-[25%] top-[62px] h-px bg-sky/40 md:top-[78px]" />
          <ol className="relative mt-3 grid grid-cols-2 gap-2 md:gap-6">
            {PARTS.map((p) => {
              const on = p.id === part;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-current={on ? "step" : undefined}
                    onClick={() => goToSection(p.id)}
                    data-part={p.id}
                    className="group flex w-full flex-col items-center gap-1.5 rounded-[18px] p-2 text-center transition-colors duration-150 hover:bg-white/5 md:p-3"
                  >
                    <span
                      aria-hidden
                      className={`grid size-10 place-items-center rounded-full border text-[17px] font-black transition-colors md:size-12 md:text-[19px] ${
                        on ? "border-sky bg-sky text-brand-deep" : "border-sky/50 bg-brand-deep text-sky"
                      }`}
                    >
                      {p.n}
                    </span>
                    <span className={`text-[12.5px] font-semibold md:text-[13.5px] ${on ? "text-sky" : "text-white/70"}`}>חלק {p.n}</span>
                    <span className={`text-[16px] font-extrabold leading-tight md:text-[21px] ${on ? "text-white" : "text-white/80"}`}>{p.label}</span>
                    <span className="hidden max-w-[34ch] text-[14px] text-white/70 md:block">{p.intro}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </nav>
  );
}

/** Large button at the end of a part that moves to the other part. */
export function PartNext({ to }: { to: "setup" | "results" }) {
  const toResults = to === "results";
  return (
    <div className="no-print mx-auto max-w-[1200px] scroll-mb-28 px-4 pb-12 md:px-8 lg:scroll-mb-0">
      <div className="flex flex-col items-start gap-3 rounded-[24px] border-t-4 border-turquoise bg-cyan-light p-5 md:flex-row md:items-center md:justify-between md:p-7">
        <div>
          <p className="text-[18px] font-extrabold text-brand-deep md:text-[20px]">{toResults ? "סיימתם להזין? עוברים לנתוני הדוח" : "רוצים לשנות נתון?"}</p>
          <p className="mt-1 text-[15px] text-ink-2">
            {toResults ? "המחירים, המשכנתה, לוח התשלומים והתשואה מחושבים לפי מה שהזנתם." : "חוזרים לחלק 1, משנים, והתוצאות מתעדכנות מיד."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => goToSection(to)}
          className="btn-accent inline-flex min-h-14 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-8 text-[18px] font-bold text-white transition-colors duration-150 hover:bg-brand-deep md:w-auto"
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
