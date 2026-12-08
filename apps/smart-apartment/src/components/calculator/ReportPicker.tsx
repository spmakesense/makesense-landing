"use client";

import { REPORT_PARTS } from "@/lib/calculator/state";
import { useCalculator } from "@/lib/calculator/store";
import { Checkbox } from "../ui";

/**
 * Chooses which comparisons the summary report includes. Shown at the start of the page (and again above the report),
 * so the advisor can decide up front what the client takes home. Cover, summary, advisor details and assumptions are
 * always in the report.
 */
export function ReportPicker({ compact = false }: { compact?: boolean }) {
  const opts = useCalculator((s) => s.reportOptions);
  const set = useCalculator((s) => s.setReportPart);
  const on = REPORT_PARTS.filter((p) => opts[p.key]).length;

  const body = (
    <fieldset>
      <legend className="text-[16px] font-bold text-ink">מה ייכנס לדוח המסכם?</legend>
      <p className="mt-1 text-[14px] text-ink-2">
        נבחרו {on} מתוך {REPORT_PARTS.length}. שער, תמונת מצב, פרטי היועץ וההנחות תמיד בדוח.
      </p>
      <div className="mt-2 grid grid-cols-2 gap-x-4 lg:grid-cols-4">
        {REPORT_PARTS.map((p) => (
          <Checkbox key={p.key} checked={opts[p.key]} onChange={(v) => set(p.key, v)}>
            {p.label}
          </Checkbox>
        ))}
      </div>
    </fieldset>
  );

  if (compact) return <div className="rounded-[14px] border border-line/80 bg-surface p-4 shadow-soft md:p-5" data-testid="report-picker-compact">{body}</div>;

  return (
    <section aria-label="בחירת תוכן הדוח" className="pt-8 md:pt-12" data-testid="report-picker">
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <details className="group rounded-[14px] border border-line/80 bg-surface shadow-soft" open>
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[15px] font-semibold text-brand-deep md:px-5">
            <span>לפני שמתחילים: אילו השוואות להציג בדוח?</span>
            <span aria-hidden className="text-ink-2 transition-transform group-open:rotate-180">▾</span>
          </summary>
          <div className="border-t border-line px-4 pb-3 pt-3 md:px-5">{body}</div>
        </details>
      </div>
    </section>
  );
}
