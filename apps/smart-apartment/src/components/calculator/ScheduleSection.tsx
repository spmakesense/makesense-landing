"use client";

import { useCalculator } from "@/lib/calculator/store";
import { fmtNum } from "@/lib/format";
import { Chapter, Field, Note, NumInput, Panel, StatusTag, TableScroll, td, th, V } from "../ui";
import { ApartmentPicker } from "./ApartmentPicker";
import { SectionLink } from "./SectionLink";
import { useDerived } from "./useDerived";

/**
 * Contractor payment schedule for the selected apartment: 7% at signing, 13% within 45 days, five payments of
 * 14% and a final 10%. Equity is used first, then the mortgage. Construction-input indexation is estimated from
 * an annual rate the user enters; the first 20% is not linked, the rest is linked on 50%. Numbers from the engine.
 */
export function ScheduleSection({ part }: { part: "setup" | "results" }) {
  const sch = useCalculator((s) => s.schedule);
  const set = useCalculator((s) => s.setSchedule);
  const derived = useDerived();
  const c = derived.contractor;
  const sel = derived.selected;
  const err = (field: string) => c.issues.find((i) => i.field === field && i.severity === "error")?.message ?? null;
  const monthLabel = (m: (typeof c.rows)[number]["month"]) => (m === null ? "—" : m.isZero() ? "בחתימה" : `חודש ${fmtNum(m, 1)}`);

  if (part === "setup")
    return (
    <Chapter
      id="schedule-setup"
      number="04"
      title="הנחות ללוח התשלומים לקבלן"
      intro="לוח התשלומים המקובל: 7% בחתימה, 13% תוך 45 יום, 5 פעימות של 14% ופעימה אחרונה של 10%. כאן מזינים את ההנחות להצמדה."
    >
          <Panel className="max-w-[720px]">
            <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-4">
              <Field label="מדד תשומות שנתי משוער" hint="הערכה בלבד" error={err("indexRate")}>
                {({ id, describedBy }) => (
                  <NumInput id={id} describedBy={describedBy} unit="%" value={sch.indexRatePercent} onChange={(v) => set("indexRatePercent", v)} invalid={!!err("indexRate")} />
                )}
              </Field>
              <Field label="חודשים עד מסירה" hint="משוער" error={err("monthsToDelivery")}>
                {({ id, describedBy }) => (
                  <NumInput id={id} describedBy={describedBy} unit="חוד׳" integer value={sch.monthsToDelivery} onChange={(v) => set("monthsToDelivery", v)} invalid={!!err("monthsToDelivery")} />
                )}
              </Field>
            </div>
            <ul className="mt-4 grid gap-1.5 text-[14px] text-ink-2">
              <li>7% בחתימה ו-13% תוך 45 יום: לא צמודים.</li>
              <li>5 פעימות של 14% ופעימה אחרונה של 10%: צמודות ב-50% מהסכום.</li>
              <li>ההון העצמי משולם ראשון, והמשכנתה משלימה את היתרה.</li>
            </ul>
          </Panel>
    </Chapter>
    );

  return (
    <Chapter
      id="schedule"
      number="03"
      title="לוח תשלומים לקבלן"
      intro="איך מתחלק מחיר הדירה לאורך הבנייה, מה משולם מההון העצמי ומה מהמשכנתה, וכמה הצמדה למדד תשומות הבנייה צפויה בכל תשלום."
    >
      <div className="flex flex-col gap-4 md:gap-6">
        <ApartmentPicker label="דירה נבחרת" />
        <p className="text-[14px] text-ink-2">
          מדד תשומות שנתי משוער {sch.indexRatePercent || "—"}% · מסירה בעוד {sch.monthsToDelivery || "—"} חודשים ·{" "}
          <SectionLink to="schedule-setup" className="font-semibold text-brand underline underline-offset-2">שינוי ההנחות</SectionLink>
        </p>
        <div className="flex flex-col gap-4">
          {!sel || c.rows[0]!.amount === null ? (
            <Note tone="info">כדי לראות את לוח התשלומים צריך מחיר לדירה הנבחרת.</Note>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="schedule-totals">
                {[
                  ["מהון עצמי", c.totals.fromEquity],
                  ["ממשכנתה", c.totals.fromMortgage],
                  ["הצמדה משוערת", c.totals.indexation],
                  ["סה״כ עם הצמדה", c.totals.withIndexation],
                ].map(([label, v]) => (
                  <div key={label as string} className="rounded-[12px] border border-line bg-surface p-3 shadow-soft">
                    <p className="text-[13px] text-ink-2">{label as string}</p>
                    <p className="tabular text-[19px] font-extrabold text-brand-deep md:text-[21px]">
                      <V v={v as never} />
                    </p>
                  </div>
                ))}
              </div>

              {/* Phone and tablet: one card per payment. */}
              <ol className="grid gap-3 md:grid-cols-2 lg:hidden" data-testid="schedule-cards">
                {c.rows.map((r) => (
                  <li key={r.id} className="rounded-[12px] border border-line bg-surface p-4 shadow-soft">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[16px] font-bold text-ink">
                        {r.label} <span className="tabular text-ink-2">· {fmtNum(r.percent, 0)}%</span>
                      </h3>
                      <span className="text-[13px] text-ink-2">{monthLabel(r.month)}</span>
                    </div>
                    <p className="tabular mt-1 text-[22px] font-extrabold text-brand-deep">
                      <V v={r.amount} />
                    </p>
                    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[14px]">
                      <dt className="text-ink-2">מהון עצמי</dt>
                      <dd className="tabular text-start font-semibold"><V v={r.fromEquity} /></dd>
                      <dt className="text-ink-2">ממשכנתה</dt>
                      <dd className="tabular text-start font-semibold"><V v={r.fromMortgage} /></dd>
                      <dt className="text-ink-2">הצמדה משוערת</dt>
                      <dd className="tabular text-start font-semibold">{r.linked ? <V v={r.indexation} /> : "לא צמוד"}</dd>
                    </dl>
                  </li>
                ))}
              </ol>

              {/* Desktop: the full table. */}
              <div className="hidden lg:block">
                <TableScroll label={`לוח תשלומים לקבלן, ${sel.title}`}>
                  <table className="w-full border-collapse" data-testid="schedule-table">
                    <caption className="sr-only">לוח תשלומים לקבלן עבור {sel.title}</caption>
                    <thead>
                      <tr>
                        {["תשלום", "אחוז", "מועד משוער", "סכום", "מהון עצמי", "ממשכנתה", "הצמדה משוערת", "סה״כ עם הצמדה"].map((h) => (
                          <th key={h} scope="col" className={th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {c.rows.map((r) => (
                        <tr key={r.id}>
                          <th scope="row" className={`${td} text-start font-semibold`}>{r.label}</th>
                          <td className={td}>{fmtNum(r.percent, 0)}%</td>
                          <td className={td}>{monthLabel(r.month)}</td>
                          <td className={td}><V v={r.amount} /></td>
                          <td className={td}><V v={r.fromEquity} /></td>
                          <td className={td}><V v={r.fromMortgage} /></td>
                          <td className={td}>{r.linked ? <V v={r.indexation} /> : <span className="text-ink-2">לא צמוד</span>}</td>
                          <td className={`${td} font-bold`}><V v={r.totalWithIndexation} /></td>
                        </tr>
                      ))}
                      <tr className="bg-page font-bold">
                        <th scope="row" className={`${td} text-start`}>סה״כ</th>
                        <td className={td}>100%</td>
                        <td className={td} />
                        <td className={td}><V v={c.totals.amount} /></td>
                        <td className={td}><V v={c.totals.fromEquity} /></td>
                        <td className={td}><V v={c.totals.fromMortgage} /></td>
                        <td className={td}><V v={c.totals.indexation} /></td>
                        <td className={td}><V v={c.totals.withIndexation} /></td>
                      </tr>
                    </tbody>
                  </table>
                </TableScroll>
              </div>

              {c.issues
                .filter((i) => i.severity === "warning")
                .map((i) => (
                  <StatusTag key={i.code} tone="warning">{i.message}</StatusTag>
                ))}
              <Note tone="info" title="מה חשוב לדעת">
                ההצמדה היא הערכה לפי המדד השנתי שהזנתם, ומתווספת למחיר הדירה. היא לא כלולה במשכנתה שחושבה למעלה. מועדי הפעימות הם
                להמחשה, בפריסה שווה עד המסירה. האחוזים, המועדים ותנאי ההצמדה נקבעים בחוזה מול הקבלן.
              </Note>
            </>
          )}
        </div>
      </div>
    </Chapter>
  );
}
