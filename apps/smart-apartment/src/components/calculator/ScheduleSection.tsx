"use client";

import { useState } from "react";
import { maybe } from "@/engine";
import { useCalculator } from "@/lib/calculator/store";
import { fmtILS, fmtNum } from "@/lib/format";
import { Chapter, Collapsible, Field, Note, NumInput, Panel, Select, StatusTag, TableScroll, td, th, V } from "../ui";
import { ApartmentPicker } from "./ApartmentPicker";
import { CashflowChart } from "./CashflowChart";
import { CashflowPeriodsTable } from "./CashflowPeriodsTable";
import { SectionLink } from "./SectionLink";
import { useDerived } from "./useDerived";

// Compact cells so the month-by-month table fits a 390px phone.
const cth = "sticky top-0 bg-page px-1.5 py-2 text-start text-[12px] font-bold text-ink-2 md:px-3 md:text-[13px]";
const ctd = "border-t border-line px-1.5 py-1.5 text-[12.5px] tabular whitespace-nowrap md:px-3 md:text-[14px]";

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
  const cf = derived.cashflow;
  const fin = useCalculator((s) => s.finance);
  const [show, setShow] = useState<"both" | "mortgage">("both");
  const calcMortgage = sel?.funding.requiredMortgage ?? null;
  const monthLabel = (m: (typeof c.rows)[number]["month"]) => (m === null ? "—" : m.isZero() ? "בחתימה" : `חודש ${fmtNum(m, 1)}`);

  if (part === "setup")
    return (
    <Chapter
      id="schedule-setup"
      number="04"
      title="לוח תשלומים, משכנתה ושכירות"
      intro="לוח התשלומים המקובל לקבלן: 7% בחתימה, 13% תוך 45 יום, 5 פעימות של 14% ופעימה אחרונה של 10%. מכאן מחושבים מועדי משיכת המשכנתה וההחזר החודשי בתקופת הבנייה."
    >
      <div className="grid gap-4 md:gap-6 lg:grid-cols-2 lg:items-start">
          <Panel title="משכנתה ושכירות בתקופת הבנייה">
            <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-4">
              <Field label="שכר דירה שאתם משלמים היום" hint="אם משלמים. אפשר להשאיר ריק" className="col-span-2 sm:col-span-1">
                {({ id, describedBy }) => (
                  <NumInput id={id} describedBy={describedBy} unit="₪" value={sch.currentRent} onChange={(v) => set("currentRent", v)} />
                )}
              </Field>
              <Field
                label="גובה המשכנתה"
                className="col-span-2 sm:col-span-1"
                hint={`${sel ? `${sel.title}: ` : ""}לפי החישוב ${fmtILS(calcMortgage)}. ריק = לפי החישוב`}
              >
                {({ id, describedBy }) => (
                  <NumInput id={id} describedBy={describedBy} unit="₪" value={sch.mortgageAmount} onChange={(v) => set("mortgageAmount", v)} placeholder={calcMortgage ? fmtNum(calcMortgage, 0) : undefined} />
                )}
              </Field>
              <Field label="החזר בתקופת הבנייה" className="col-span-2">
                {({ id }) => (
                  <Select
                    id={id}
                    value={sch.repayment}
                    onChange={(v) => set("repayment", v)}
                    options={[
                      { value: "full", label: "החזר מלא מכל משיכה (קרן וריבית)" },
                      { value: "interest", label: "ריבית בלבד עד המסירה (גרייס חלקי)" },
                    ]}
                  />
                )}
              </Field>
            </div>
            <p className="mt-3 text-[13px] text-ink-2">
              כל פעימה שממומנת מהמשכנתה נמשכת במועדה, וההחזר עליה מתחיל בחודש שאחרי. השכירות נמשכת עד המסירה. הריבית והתקופה נלקחות מהמסגרת הפיננסית.
            </p>
          </Panel>
          <Panel title="הצמדה ומועד מסירה">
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
      </div>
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
              <section aria-labelledby="cashflow-title" className="rounded-[14px] border border-line/80 bg-surface p-4 shadow-soft md:p-6" data-testid="cashflow">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h3 id="cashflow-title" className="text-[19px] font-extrabold text-brand-deep md:text-[21px]">כמה תשלמו כל חודש עד המסירה ואחריה</h3>
                    <p className="mt-1 text-[14px] text-ink-2">
                      משכנתה {fmtILS(derived.mortgageForSchedule)}{derived.mortgageOverridden ? " (הוזנה ידנית)" : " (לפי החישוב)"} · שכירות היום {sch.currentRent ? fmtILS(maybe(sch.currentRent)) : "לא הוזנה"} ·{" "}
                      {sch.repayment === "full" ? "החזר מלא מכל משיכה" : "ריבית בלבד עד המסירה"}
                    </p>
                  </div>
                  <div role="group" aria-label="מה להציג בגרף" className="inline-flex rounded-[10px] bg-page p-1">
                    {(
                      [
                        ["both", "שכירות + משכנתה"],
                        ["mortgage", "משכנתה בלבד"],
                      ] as const
                    ).map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={show === k}
                        onClick={() => setShow(k)}
                        className={`min-h-10 rounded-[8px] px-3 text-[14px] font-bold transition-colors duration-150 ${show === k ? "bg-brand-deep text-white" : "text-ink-2 hover:text-brand-deep"}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                {cf.points.length === 0 || cf.deliveryMonth === null ? (
                  <Note tone="info" className="mt-4">
                    {cf.issues.filter((i) => i.severity === "error").map((i) => i.message).join(" ") || "אין מספיק נתונים לגרף."}
                  </Note>
                ) : (
                  <>
                    <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid="cashflow-summary">
                      {(
                        [
                          [show === "both" ? "שיא חודשי לפני המסירה" : "החזר לפני המסירה (שיא)", show === "both" ? cf.summary.peakBeforeDelivery : cf.points.filter((p) => p.month < cf.deliveryMonth!).reduce((m, p) => (p.mortgage.gt(m) ? p.mortgage : m), cf.points[0]!.mortgage)],
                          ["החזר חודשי אחרי המסירה", cf.summary.paymentAfterDelivery],
                          ["שכירות עד המסירה (סה״כ)", cf.summary.rentUntilDelivery],
                          ["החזרי משכנתה עד המסירה (סה״כ)", cf.summary.mortgageUntilDelivery],
                        ] as const
                      ).map(([label, v]) => (
                        <div key={label} className="rounded-[10px] bg-page p-3">
                          <dt className="text-[12.5px] text-ink-2">{label}</dt>
                          <dd className="tabular text-[18px] font-extrabold text-brand-deep md:text-[20px]">
                            <V v={v} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {cf.hasRent && cf.summary.overlapMonths !== null && cf.summary.overlapMonths > 0 && (
                      <p className="mt-3 text-[14px]">
                        במשך <strong>{cf.summary.overlapMonths} חודשים</strong> תשלמו גם שכירות וגם משכנתה. כדאי לבדוק שההחזר המשולב נכנס בתקציב החודשי.
                      </p>
                    )}
                    <div className="mt-4">
                      <CashflowChart points={cf.points} deliveryMonth={cf.deliveryMonth} show={show} />
                    </div>
                    <h4 className="mt-5 text-[16px] font-extrabold text-brand-deep">
                      לוח התשלומים בתקופת הבנייה: {show === "both" && cf.hasRent ? "משכנתה, שכירות וסה״כ" : "משכנתה"}
                    </h4>
                    <p className="mt-0.5 text-[13px] text-ink-2">כל שורה היא תקופה שבה התשלום החודשי לא משתנה. הוא עולה עם כל פעימה שנמשכת מהמשכנתה.</p>
                    <div className="mt-2">
                      <CashflowPeriodsTable cf={cf} show={show} thClass={`${cth.replace("sticky top-0 ", "")} align-bottom max-sm:px-0.5 max-sm:text-[11px]`} tdClass={`${ctd} max-sm:px-0.5 max-sm:text-[11px]`} />
                    </div>
                    {cf.issues
                      .filter((i) => i.severity === "warning")
                      .map((i) => (
                        <p key={i.code} className="mt-2"><StatusTag tone="warning">{i.message}</StatusTag></p>
                      ))}
                    <Collapsible className="mt-4" title="הנתונים לפי חודש" meta="טבלה" testId="cashflow-table">
                      <div role="region" aria-label="תשלום חודשי לפי חודש" tabIndex={0} className="max-h-[360px] overflow-y-auto">
                        <table className="w-full border-collapse">
                          <thead>
                            <tr>
                              {["חודש", "שכירות", "משכנתה", "סה״כ"].map((h) => (
                                <th key={h} scope="col" className={cth}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {cf.points.map((p) => (
                              <tr key={p.month} className={p.month === cf.deliveryMonth ? "bg-cyan-light/50" : ""}>
                                <th scope="row" className={`${ctd} text-start font-semibold`}>{p.month}{p.month === cf.deliveryMonth ? " · מסירה" : ""}</th>
                                <td className={ctd}><V v={p.rent} /></td>
                                <td className={ctd}><V v={p.mortgage} /></td>
                                <td className={`${ctd} font-bold`}><V v={p.total} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </Collapsible>
                    <p className="mt-3 text-[13px] text-ink-2">
                      להמחשה בלבד: ריבית קבועה {fin.ratePercent || "—"}% ל-{fin.years || "—"} שנה (מהמסגרת הפיננסית), מועדי הפעימות בפריסה שווה עד המסירה, בלי הצמדה למדד ובלי ביטוחים. {derived.profile.financingVerificationMessage}
                    </p>
                  </>
                )}
              </section>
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
