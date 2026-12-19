"use client";

import { ACQUISITION_CATEGORIES, LOTTERY_EQUITY_RULE, maybe, type AcquisitionKey, type Dec } from "@/engine";
import { fmtILS } from "@/lib/format";
import { useCalculator } from "@/lib/calculator/store";
import type { FinanceForm } from "@/lib/calculator/state";
import { Chapter, Collapsible, Field, Note, NumInput, Panel, Select, StatusTag, V } from "../ui";
import { issueFor, useDerived } from "./useDerived";
import { ApartmentPicker } from "./ApartmentPicker";
import { ExpenseList } from "./ExpenseList";

// Compact cells so the 5-column sensitivity table fits a 390px phone without scrolling.
const thc = "bg-page px-1.5 py-2 text-start text-[12px] font-bold text-ink-2 md:px-3 md:text-[13px]";
const tdc = "border-t border-line px-1.5 py-2 text-[12.5px] tabular whitespace-nowrap md:px-3 md:text-[14px]";

export function MortgageSection({ part }: { part: "setup" | "results" }) {
  const f = useCalculator((s) => s.finance);
  const set = useCalculator((s) => s.setFinance);
  const acqForm = useCalculator((s) => s.acquisition);
  const setAcq = useCalculator((s) => s.setAcquisition);
  const derived = useDerived();
  const sel = derived.selected;
  const fp = sel?.funding;
  const issues = fp?.issues ?? derived.profile.issues;
  const maxPmt = maybe(f.maxPayment);
  const desired = maybe(f.desiredPayment);
  const acq = derived.acquisition;
  const acqError = acq.invalid ? "יש סכום שאינו תקין (שלילי או לא מספר). הוא לא נספר." : issueFor(issues, "acquisitionExpenses");
  const within = derived.apartments.filter((a) => a.withinMaxPrice === true);

  const num = (k: keyof FinanceForm, label: string, unit: string, hint?: string, fieldKey?: string, wide = false) => (
    <Field label={label} hint={hint} error={issueFor(issues, fieldKey ?? k)} className={wide ? "col-span-2 sm:col-span-1" : ""}>
      {({ id, describedBy }) => (
        <NumInput id={id} describedBy={describedBy} unit={unit} value={f[k]} onChange={(v) => set(k, v)} invalid={!!issueFor(issues, fieldKey ?? k)} />
      )}
    </Field>
  );

  const budgetTag = (pmt: Dec | null) => {
    if (pmt === null) return <StatusTag tone="neutral">אין מספיק נתונים</StatusTag>;
    if (maxPmt === null) return <StatusTag tone="neutral">לא הוגדר החזר מרבי</StatusTag>;
    if (pmt.gt(maxPmt)) return <StatusTag tone="negative">חורג מההחזר המרבי</StatusTag>;
    if (desired !== null && pmt.gt(desired)) return <StatusTag tone="warning">מעל הרצוי, בתוך המרבי</StatusTag>;
    return <StatusTag tone="positive">בתוך התקציב החודשי</StatusTag>;
  };

  if (part === "setup")
    return (
    <Chapter
      id="finance"
      number="03"
      title="המסגרת הפיננסית שלכם"
      intro="הון עצמי, הכנסה, ההחזר החודשי שנוח לכם והוצאות הרכישה. מכאן מחושבות המשכנתה והדירה שאפשר לקנות."
    >
        <Panel>
          <div className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-4 md:gap-x-4">
            {num("availableEquity", "הון עצמי זמין כעת", "₪", "כסף נזיל שזמין היום", undefined, true)}
            {num("financialReserve", "כרית ביטחון", "₪", "לא נוגעים בו")}
            {num("monthlyNetIncome", "הכנסה חודשית נטו", "₪", "של כל משק הבית")}
            {num("existingObligations", "הלוואות קיימות", "₪", "החזר בחודש", "existingMonthlyObligations")}
            {num("desiredPayment", "החזר רצוי", "₪", "בחודש", "desiredMonthlyPayment")}
            {num("maxPayment", "החזר מרבי", "₪", "בחודש, לאורך זמן", "maxMonthlyPayment")}
            {num("ratePercent", "ריבית שנתית", "%", "להמחשה, לא הצעת בנק", "annualRate")}
            <Field label="תקופת המשכנתה" error={issueFor(issues, "years")}>
              {({ id }) => (
                <Select
                  id={id}
                  value={f.years}
                  onChange={(v) => set("years", v)}
                  options={["15", "20", "25", "30"].map((y) => ({ value: y, label: `${y} שנה` }))}
                />
              )}
            </Field>
          </div>
          <div className="mt-5 rounded-[14px] border border-line p-4" data-testid="financing-rule">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-start">
              <Field label="איך מחושב ההון העצמי הנדרש">
                {({ id }) => (
                  <Select
                    id={id}
                    value={f.financingRule}
                    onChange={(v) => set("financingRule", v as FinanceForm["financingRule"])}
                    options={[
                      { value: "lottery", label: "מדרגות לזוכי הגרלה" },
                      { value: "ratio", label: "שיעור מימון אחיד" },
                    ]}
                  />
                )}
              </Field>
              {f.financingRule === "ratio" ? (
                num("financingRatioPercent", "שיעור מימון", "%", "החלק מהמחיר שהמשכנתה מממנת", "assumedMaxFinancingRatio")
              ) : (
                <ul className="flex flex-col gap-1 text-[14px] text-ink-2" aria-label="מדרגות ההון העצמי">
                  {LOTTERY_EQUITY_RULE.tiers.map((t) => (
                    <li key={t.label} className="flex gap-2">
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                      {t.label}
                    </li>
                  ))}
                  <li className="mt-1 text-[13px]">המשכנתה המרבית היא מחיר הדירה פחות ההון העצמי הנדרש.</li>
                </ul>
              )}
            </div>
          </div>
          <Collapsible
            className="mt-5"
            testId="acquisition"
            title="הוצאות רכישה"
            meta={acq.total ? `${fmtILS(acq.total)} · ${acq.entered} מתוך ${acq.count}` : "לא הוזנו"}
          >
            <ExpenseList
              items={ACQUISITION_CATEGORIES.map((c) => ({ key: c.key, label: c.label, hint: c.hint, value: acqForm[c.key] }))}
              onChange={(k, v) => setAcq(k as AcquisitionKey, v)}
            />
            <div className="mt-2 flex items-center justify-between gap-3 rounded-[14px] bg-cyan-light px-4 py-3" role="status" aria-live="polite">
              <span className="font-bold text-brand-deep">סה״כ הוצאות רכישה</span>
              <span className="tabular text-[20px] font-black text-brand-deep" data-testid="acquisition-total">
                <V v={acq.total} />
              </span>
            </div>
            {acqError && <p className="mt-2 text-[13px] font-semibold text-negative">{acqError}</p>}
            <p className="mt-2 text-[13px] text-ink-2">
              הסכום יורד מההון העצמי לפני חישוב המשכנתה. סעיף ריק לא נספר כאפס. הסכומים להמחשה, לבדיקה מול עורך הדין והבנק.
            </p>
          </Collapsible>
          <details className="mt-3 rounded-[14px] border border-line">
            <summary className="flex min-h-11 cursor-pointer list-none items-center px-4 font-bold text-brand-deep">הנחות נוספות</summary>
            <div className="grid grid-cols-2 gap-3 border-t border-line p-4 md:gap-4">
              {num("additionalEquity", "הון עצמי נוסף צפוי", "₪", "לא נספר בחישוב עד שיהיה זמין", "additionalExpectedEquity")}
              <Field label="מועד זמינות ההון הנוסף">
                {({ id }) => (
                  <input
                    id={id}
                    type="month"
                    value={f.additionalEquityDate}
                    onChange={(e) => set("additionalEquityDate", e.target.value)}
                    className="h-11 w-full rounded-[10px] border border-line bg-surface px-3 text-[16px]"
                  />
                )}
              </Field>
            </div>
          </details>
        </Panel>
    </Chapter>
    );

  return (
    <Chapter
      id="mortgage"
      number="02"
      title="כמה משכנתה תצטרכו?"
      intro="כמה הון עצמי נשאר אחרי הוצאות וכרית ביטחון, כמה משכנתה תידרש ומה יהיה ההחזר החודשי."
    >
        <div className="flex flex-col gap-4 md:gap-6">
          <ApartmentPicker label="דירה לניתוח" />
          {!sel || !fp ? null : (
            <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
              <div className="rounded-[16px] bg-gradient-to-br from-brand to-brand-deep p-5 text-white shadow-raised md:p-6">
                <h3 className="text-[18px] font-bold text-cyan-light">{sel.title}</h3>
                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
                  {[
                    ["מחיר רכישה", fp.purchasePrice, "ils"],
                    ["הון עצמי זמין לרכישה", fp.availableEquityForPurchase, "ils"],
                    ["משכנתה נדרשת", fp.requiredMortgage, "ils"],
                    [`החזר חודשי (${f.years || "—"} שנה)`, fp.monthlyPayment, "ils"],
                    ["שיעור מימון ממחיר הרכישה", fp.loanToPrice, "ratio"],
                    ["הון עצמי נדרש", fp.requiredEquity, "ils"],
                    ["משכנתה מרבית", fp.maxMortgageByRule, "ils"],
                    ["פער הון עצמי", fp.equityShortfall, "ils"],
                  ].map(([label, v, kind]) => (
                    <div key={label as string}>
                      <dt className="text-[14px] text-white/80">{label as string}</dt>
                      <dd className="text-[22px] font-black leading-tight md:text-[28px]">
                        <V v={v as Dec | null} kind={kind as "ils" | "ratio"} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex flex-col gap-3">
                <Note tone="info" title="בדיקת זכאות למימון">
                  {fp.financingVerificationMessage}{" "}
                  {fp.equityTierLabel
                    ? `ההון העצמי הנדרש והמשכנתה המרבית מחושבים לפי מדרגות לזוכי הגרלה (${fp.equityTierLabel}) ואינם אישור למימון.`
                    : `ההון העצמי הנדרש והמשכנתה המרבית מחושבים לפי שיעור מימון של ${f.financingRatioPercent || "—"}% ואינם אישור למימון.`}
                </Note>
                {fp.fundingGap && fp.fundingGap.gt(0) && (
                  <Note tone="negative" title="פער מימון">
                    הוצאות הרכישה וכרית הביטחון גבוהות מההון העצמי הזמין ב-<V v={fp.fundingGap} />. יש להשלים את הסכום הזה בנפרד.
                  </Note>
                )}
                {fp.equityShortfall && fp.equityShortfall.gt(0) && (
                  <Note tone="warning" title="חסר הון עצמי">
                    לפי {fp.equityTierLabel ? "מדרגות המימון" : "שיעור המימון"}, נדרש הון עצמי של <V v={fp.requiredEquity} /> לרכישה. חסרים <V v={fp.equityShortfall} />.
                  </Note>
                )}
                {fp.excludedGrants.length > 0 && (
                  <Note tone="info">
                    {fp.excludedGrants.map((g) => `${g.label}: ${g.reason}`).join(" · ")}
                  </Note>
                )}
                {fp.futureEquity && fp.futureEquity.gt(0) && (
                  <Note tone="info">
                    הון עצמי עתידי של <V v={fp.futureEquity} /> לא נספר בחישוב, כי הוא עדיין לא זמין.
                  </Note>
                )}
                {fp.status !== "complete" && fp.issues.filter((i) => i.severity === "error").length > 0 && (
                  <Note tone="warning" title="חסרים נתונים לחישוב">
                    <ul className="list-disc ps-5">
                      {fp.issues.filter((i) => i.severity === "error").map((i) => <li key={i.code}>{i.message}</li>)}
                    </ul>
                  </Note>
                )}
              </div>
            </div>
          )}
        </div>

      {sel && fp && (
        <div className="mt-8">
          <h3 className="mb-3 text-[20px] font-extrabold text-brand-deep">החזר חודשי לפי תקופה: {sel.title}</h3>
          {fp.termPayments.length === 0 ? (
            <p className="rounded-[12px] border border-dashed border-line p-5 text-[15px] text-ink-2">אין מספיק נתונים לחישוב.</p>
          ) : (
            <ul aria-label="החזר חודשי לפי תקופה" className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid="term-payments">
              {fp.termPayments.map((t) => {
                const current = String(t.years) === f.years;
                return (
                  <li key={t.years} className={`flex flex-col gap-1 rounded-[12px] border bg-surface p-3.5 shadow-soft md:p-4 ${current ? "border-brand ring-1 ring-brand" : "border-line"}`}>
                    <p className="flex items-center justify-between gap-2 text-[14px] font-bold text-ink-2">
                      {t.years} שנה
                      {current && <span className="rounded-full bg-cyan-light px-2 py-0.5 text-[12px] text-brand-deep">נבחר</span>}
                    </p>
                    <p className="text-[22px] font-black leading-tight text-brand-deep md:text-[26px]">
                      <V v={t.monthlyPayment} />
                      <span className="sr-only"> בחודש</span>
                    </p>
                    <p className="text-[12.5px] leading-snug text-ink-2">
                      סך ריבית <span className="font-semibold text-ink"><V v={t.totalInterest} /></span>
                      <br />
                      סך תשלומים <span className="font-semibold text-ink"><V v={t.totalRepayment} /></span>
                    </p>
                    <div className="mt-1">{budgetTag(t.monthlyPayment)}</div>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-2 text-[13px] text-ink-2">
            ריבית קבועה להמחשה ({f.ratePercent || "—"}%), לוח שפיצר. ההחזר אינו הצעה של בנק ואינו כולל: {fp.excludedCosts.join(", ")}.
          </p>

          <Collapsible className="mt-6" title={`ניתוח רגישות לריבית: ${sel.title}`} meta="פתיחה" testId="rate-sensitivity">
            {sel.sensitivity ? (
              <>
                <div role="region" aria-label="טבלת רגישות לריבית" tabIndex={0} className="relative overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th scope="col" className={thc}>ריבית</th>
                        {derived.terms.map((t) => <th key={t} scope="col" className={thc}>{t} שנה</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {sel.sensitivity.map((row, i) => (
                        <tr key={i}>
                          <th scope="row" className={`${tdc} text-start font-bold`}>
                            <V v={row[0]!.annualRate.times(100)} kind="pct" digits={1} />
                          </th>
                          {row.map((c) => (
                            <td key={c.years} className={`${tdc} ${c.exceedsBudget ? "bg-negative-bg font-bold text-negative" : ""}`}>
                              <V v={c.monthlyPayment} />
                              {c.exceedsBudget && (
                                <>
                                  <span aria-hidden> *</span>
                                  <span className="sr-only"> (מעל התקציב)</span>
                                </>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-[13px] text-ink-2">
                  * מעל ההחזר החודשי המרבי שהגדרתם. שיעורי הריבית הם תרחישים להמחשה בלבד, לא הצעות שוק עדכניות.
                </p>
              </>
            ) : (
              <p className="text-[15px] text-ink-2">אין מספיק נתונים לחישוב.</p>
            )}
          </Collapsible>
        </div>
      )}

      <section aria-labelledby="which-apartment-title" className="mt-10 rounded-[12px] border border-line bg-surface p-5 shadow-soft md:p-6">
        <h3 id="which-apartment-title" className="text-[22px] font-black text-brand-deep md:text-[26px]">איזו דירה אפשר לקנות?</h3>
        <p className="mt-1 text-[15px] text-ink-2">כל סוג דירה מול המחיר המרבי המשוער וההחזר החודשי שהגדרתם.</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <dl className="flex flex-col gap-3 text-[15px]">
              <Row label="מחיר דירה מרבי משוער" v={derived.profile.maxAffordablePrice} strong />
              <Row label="משכנתה מרבית לפי ההחזר המרבי" v={derived.profile.maxAffordableMortgage} />
              <Row label="הון עצמי זמין לרכישה" v={derived.profile.availableEquityForPurchase} />
            </dl>
            <p className="mt-3 text-[13px] text-ink-2">
              {derived.profile.maxAffordablePriceConstraint === "equity"
                ? f.financingRule === "ratio" ? "המחיר המרבי מוגבל כאן בהון העצמי, לפי שיעור המימון." : "המחיר המרבי מוגבל כאן בהון העצמי, לפי מדרגות המימון לזוכי הגרלה."
                : derived.profile.maxAffordablePriceConstraint === "monthlyPayment"
                  ? "המחיר המרבי מוגבל כאן בהחזר החודשי המרבי שהגדרתם."
                  : "יש להזין החזר חודשי מרבי או רצוי כדי לחשב."}{" "}
              זו הערכת יכולת של משק הבית, לא אישור בנק.
            </p>
            {within.length > 0 && (
              <Note tone="positive" className="mt-4" title="בטווח המחיר המשוער">
                {within.map((a) => a.title).join(", ")}
              </Note>
            )}
          </div>

          <ul aria-label="סוגי הדירות מול היכולת" className="flex flex-col gap-3" data-testid="which-apartment">
            {derived.apartments.map((a) => (
              <li key={a.apt.id} className="rounded-[12px] border border-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                  <h4 className="text-[17px] font-extrabold text-brand-deep">{a.title}</h4>
                  {a.withinMaxPrice === null ? (
                    <StatusTag tone="neutral">אין מספיק נתונים</StatusTag>
                  ) : a.withinMaxPrice ? (
                    <StatusTag tone="positive">בטווח המחיר המשוער</StatusTag>
                  ) : (
                    <StatusTag tone="negative">מעל המחיר המשוער</StatusTag>
                  )}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[14px] sm:grid-cols-4">
                  <div>
                    <dt className="text-[12.5px] text-ink-2">מחיר</dt>
                    <dd className="font-bold"><V v={a.effectivePrice} /></dd>
                  </div>
                  <div>
                    <dt className="text-[12.5px] text-ink-2">משכנתה נדרשת</dt>
                    <dd className="font-bold"><V v={a.funding.requiredMortgage} /></dd>
                  </div>
                  <div>
                    <dt className="text-[12.5px] text-ink-2">שיעור מימון</dt>
                    <dd className="font-bold"><V v={a.funding.loanToPrice} kind="ratio" /></dd>
                  </div>
                  <div>
                    <dt className="text-[12.5px] text-ink-2">החזר ({f.years || "—"} שנה)</dt>
                    <dd className="font-bold"><V v={a.funding.monthlyPayment} /></dd>
                  </div>
                </dl>
                <div className="mt-2">{budgetTag(a.funding.monthlyPayment)}</div>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-[13px] text-ink-2">{derived.profile.financingVerificationMessage}</p>
      </section>
    </Chapter>
  );
}

function Row({ label, v, strong }: { label: string; v: Dec | null; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2.5 last:border-0">
      <dt className="text-ink-2">{label}</dt>
      <dd className={strong ? "text-[22px] font-black text-brand-deep" : "font-bold"}>
        <V v={v} />
      </dd>
    </div>
  );
}

