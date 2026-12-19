"use client";

import { fmtILS, fmtPct, MISSING } from "@/lib/format";
import { useCalculator } from "@/lib/calculator/store";
import { useDerived } from "./useDerived";

/** Live snapshot of the selected apartment, computed by the engine from the current form state. */
export function HeroPreview() {
  const derived = useDerived();
  const isExample = useCalculator((s) => s.isExample);
  const sel = derived.selected;
  const f = sel?.funding;
  const rows: { label: string; value: string }[] = [
    { label: "הון עצמי זמין לרכישה", value: fmtILS(f?.availableEquityForPurchase) },
    { label: "משכנתה נדרשת", value: fmtILS(f?.requiredMortgage) },
    { label: "שיעור מימון", value: f?.loanToPrice ? fmtPct(f.loanToPrice.times(100), 1) : MISSING },
  ];
  return (
    <div className="rounded-[24px] border-t-4 border-turquoise bg-white p-5 text-ink shadow-raised md:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[14px] font-bold text-teal">{sel ? sel.title : "דירה לניתוח"}</p>
        <span className="rounded-full bg-cyan-light px-2.5 py-0.5 text-[12px] font-bold text-brand-deep">
          {isExample ? "נתוני דוגמה" : "לפי הנתונים שלכם"}
        </span>
      </div>
      <p className="mt-3 text-[13px] text-ink-2">מחיר הדירה, כולל מע״מ</p>
      <p className="grad-num tabular py-1 text-[44px] font-black leading-none text-brand-deep md:text-[52px]">
        {fmtILS(sel?.effectivePrice)}
      </p>
      <div className="mt-4 flex items-baseline justify-between gap-3 rounded-full bg-cyan-light px-5 py-3">
        <span className="text-[14px] font-semibold text-ink-2">החזר חודשי משוער</span>
        <span className="tabular text-[22px] font-black text-ink">{fmtILS(f?.monthlyPayment)}</span>
      </div>
      <dl className="mt-3 divide-y divide-line text-[14px]">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3 py-2">
            <dt className="text-ink-2">{r.label}</dt>
            <dd className="tabular font-bold">{r.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[12px] leading-snug text-ink-2">הערכה בלבד. נדרשת בדיקת זכאות למימון מול היועץ והבנק.</p>
    </div>
  );
}
