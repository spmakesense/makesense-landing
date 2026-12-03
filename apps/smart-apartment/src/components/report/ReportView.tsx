"use client";

import { ArrowRight, Printer } from "lucide-react";
import { useMemo } from "react";
import { deriveCalculator } from "@/lib/calculator/derive";
import { useCalculator } from "@/lib/calculator/store";
import { useStoreHydrated } from "../calculator/StoreHydrator";
import { Button } from "../ui";
import { FitToWidth } from "./FitToWidth";
import { ReportDocument } from "./ReportDocument";

export function ReportView() {
  const hydrated = useStoreHydrated();
  const state = useCalculator();
  const derived = useMemo(() => deriveCalculator(state), [state]);
  const now = useMemo(() => new Date(), []);

  return (
    <div className="min-h-screen bg-page print:bg-white">
      <div className="no-print sticky top-0 z-20 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[860px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <a href="/calculator#report" className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline">
            <ArrowRight aria-hidden className="size-5" />
            חזרה למחשבון
          </a>
          <Button onClick={() => window.print()}>
            <Printer aria-hidden className="size-5" />
            שמירה כ-PDF / הדפסה
          </Button>
        </div>
      </div>
      <main className="relative mx-auto max-w-[860px] overflow-x-hidden px-2 py-4 sm:px-4 md:py-6 print:max-w-none print:overflow-visible print:p-0">
        {hydrated ? (
          <>
            <p className="no-print mb-3 text-center text-[13px] text-ink-2 md:hidden">הדוח מוצג בגודל עמוד A4 מוקטן. אפשר להגדיל בצביטה.</p>
            <FitToWidth width={820}>
              <div className="overflow-hidden shadow-raised print:shadow-none">
                <ReportDocument state={state} derived={derived} generatedAt={now} />
              </div>
            </FitToWidth>
          </>
        ) : (
          <p role="status" className="p-8 text-center text-ink-2">טוען את הדוח…</p>
        )}
      </main>
    </div>
  );
}
