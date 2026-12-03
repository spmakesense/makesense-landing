"use client";

import { maybe, type Dec } from "@/engine";
import { useCalculator } from "@/lib/calculator/store";
import type { FinanceForm } from "@/lib/calculator/state";
import { Chapter, Field, Note, NumInput, Panel, Select, StatusTag, TableScroll, td, th, V } from "../ui";
import { issueFor, useDerived } from "./useDerived";
import { ApartmentPicker } from "./ApartmentPicker";

export function MortgageSection() {
  const f = useCalculator((s) => s.finance);
  const set = useCalculator((s) => s.setFinance);
  const derived = useDerived();
  const sel = derived.selected;
  const fp = sel?.funding;
  const issues = fp?.issues ?? derived.profile.issues;
  const maxPmt = maybe(f.maxPayment);
  const desired = maybe(f.desiredPayment);

  const num = (k: keyof FinanceForm, label: string, unit: string, hint?: string, fieldKey?: string) => (
    <Field label={label} hint={hint} error={issueFor(issues, fieldKey ?? k)}>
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

  return (
    <Chapter
      id="mortgage"
      number="04"
      title="הון עצמי ומשכנתה"
      intro="מחשבים כמה הון עצמי נשאר לרכישה אחרי הוצאות וכרית ביטחון, כמה משכנתה תידרש ומה ההחזר החודשי המשוער."
    >
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <Panel title="המסגרת הפיננסית שלכם">
          <div className="grid gap-4 sm:grid-cols-2">
            {num("availableEquity", "הון עצמי זמין כעת", "₪", "כסף נזיל שזמין כבר היום")}
            {num("acquisitionExpenses", "הוצאות רכישה", "₪", "עורך דין, שמאות, עמלות ועוד")}
            {num("financialReserve", "כרית ביטחון", "₪", "סכום שלא נוגעים בו")}
            {num("monthlyNetIncome", "הכנסה חודשית נטו של משק הבית", "₪")}
            {num("existingObligations", "החזרי הלוואות קיימים", "₪", "בחודש", "existingMonthlyObligations")}
            {num("desiredPayment", "החזר חודשי רצוי", "₪", undefined, "desiredMonthlyPayment")}
            {num("maxPayment", "החזר חודשי מרבי", "₪", "הסכום הגבוה ביותר שתוכלו לשלם לאורך זמן", "maxMonthlyPayment")}
            {num("ratePercent", "ריבית שנתית משוערת", "%", "הנחה להמחשה, לא הצעה של בנק", "annualRate")}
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
          <details className="mt-5 rounded-[8px] border border-line">
            <summary className="flex min-h-11 cursor-pointer list-none items-center px-4 font-bold text-brand-deep">הנחות נוספות</summary>
            <div className="grid gap-4 border-t border-line p-4 sm:grid-cols-2">
              {num("financingRatioPercent", "שיעור מימון מרבי להמחשה", "%", "הנחה בלבד. השיעור בפועל נקבע לפי כללי בנק ישראל ותנאי הבנק.", "assumedMaxFinancingRatio")}
              {num("additionalEquity", "הון עצמי נוסף צפוי", "₪", "לא נספר בחישוב עד שיהיה זמין", "additionalExpectedEquity")}
              <Field label="מועד זמינות ההון הנוסף">
                {({ id }) => (
                  <input
                    id={id}
                    type="month"
                    value={f.additionalEquityDate}
                    onChange={(e) => set("additionalEquityDate", e.target.value)}
                    className="h-11 w-full rounded-[8px] border border-line bg-surface px-3 text-[16px]"
                  />
                )}
              </Field>
            </div>
          </details>
        </Panel>

        <div className="flex flex-col gap-6">
          <ApartmentPicker label="דירה לניתוח" />
          {!sel || !fp ? null : (
            <>
              <div className="rounded-[12px] bg-brand p-5 text-white shadow-raised md:p-6">
                <h3 className="text-[18px] font-bold text-cyan-light">{sel.title}</h3>
                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">
                  {[
                    ["מחיר רכישה", fp.purchasePrice, "ils"],
                    ["הון עצמי זמין לרכישה", fp.availableEquityForPurchase, "ils"],
                    ["משכנתה נדרשת", fp.requiredMortgage, "ils"],
                    [`החזר חודשי (${f.years || "—"} שנה)`, fp.monthlyPayment, "ils"],
                    ["שיעור מימון ממחיר הרכישה", fp.loanToPrice, "ratio"],
                    ["פער הון עצמי", fp.equityShortfall, "ils"],
                  ].map(([label, v, kind]) => (
                    <div key={label as string}>
                      <dt className="text-[14px] text-white/80">{label as string}</dt>
                      <dd className="text-[24px] font-black leading-tight md:text-[28px]">
                        <V v={v as Dec | null} kind={kind as "ils" | "ratio"} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex flex-col gap-3">
                <Note tone="info" title="בדיקת זכאות למימון">
                  {fp.financingVerificationMessage} שיעור המימון והפער בהון העצמי מחושבים לפי הנחה של {f.financingRatioPercent || "—"}% ואינם אישור למימון.
                </Note>
                {fp.fundingGap && fp.fundingGap.gt(0) && (
                  <Note tone="negative" title="פער מימון">
                    הוצאות הרכישה וכרית הביטחון גבוהות מההון העצמי הזמין ב-<V v={fp.fundingGap} />. יש להשלים את הסכום הזה בנפרד.
                  </Note>
                )}
                {fp.equityShortfall && fp.equityShortfall.gt(0) && (
                  <Note tone="warning" title="חסר הון עצמי">
                    לפי הנחת שיעור המימון, נדרש הון עצמי של <V v={fp.requiredEquity} /> לרכישה. חסרים <V v={fp.equityShortfall} />.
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
            </>
          )}
        </div>
      </div>

      {sel && fp && (
        <div className="mt-8 grid gap-6 xl:grid-cols-2">
          <div>
            <h3 className="mb-3 text-[20px] font-extrabold text-brand-deep">החזר חודשי לפי תקופה — {sel.title}</h3>
            <TableScroll label="החזר חודשי לפי תקופה">
              <table className="w-full min-w-[560px] border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className={th}>תקופה</th>
                    <th scope="col" className={th}>החזר חודשי</th>
                    <th scope="col" className={th}>סך תשלומים</th>
                    <th scope="col" className={th}>סך ריבית</th>
                    <th scope="col" className={th}>מול התקציב</th>
                  </tr>
                </thead>
                <tbody>
                  {fp.termPayments.length === 0 ? (
                    <tr><td colSpan={5} className={`${td} text-ink-2`}>אין מספיק נתונים לחישוב.</td></tr>
                  ) : (
                    fp.termPayments.map((t) => (
                      <tr key={t.years} className={String(t.years) === f.years ? "bg-cyan-light/40" : ""}>
                        <th scope="row" className={`${td} text-start font-bold`}>{t.years} שנה</th>
                        <td className={`${td} font-bold`}><V v={t.monthlyPayment} /></td>
                        <td className={td}><V v={t.totalRepayment} /></td>
                        <td className={td}><V v={t.totalInterest} /></td>
                        <td className={td}>{budgetTag(t.monthlyPayment)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </TableScroll>
            <p className="mt-2 text-[13px] text-ink-2">
              ריבית קבועה להמחשה ({f.ratePercent || "—"}%), לוח שפיצר. ההחזר אינו הצעה של בנק ואינו כולל: {fp.excludedCosts.join(", ")}.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-[20px] font-extrabold text-brand-deep">רגישות לריבית — {sel.title}</h3>
            <TableScroll label="טבלת רגישות לריבית">
              <table className="w-full min-w-[520px] border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className={th}>ריבית</th>
                    {derived.terms.map((t) => <th key={t} scope="col" className={th}>{t} שנה</th>)}
                  </tr>
                </thead>
                <tbody>
                  {(sel.sensitivity ?? []).map((row, i) => (
                    <tr key={i}>
                      <th scope="row" className={`${td} text-start font-bold`}>
                        <V v={row[0]!.annualRate.times(100)} kind="pct" digits={1} />
                      </th>
                      {row.map((c) => (
                        <td key={c.years} className={`${td} ${c.exceedsBudget ? "bg-negative-bg font-semibold text-negative" : ""}`}>
                          <V v={c.monthlyPayment} />
                          {c.exceedsBudget && <span className="ms-1 text-[12px]">· מעל התקציב</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {!sel.sensitivity && (
                    <tr><td colSpan={5} className={`${td} text-ink-2`}>אין מספיק נתונים לחישוב.</td></tr>
                  )}
                </tbody>
              </table>
            </TableScroll>
            <p className="mt-2 text-[13px] text-ink-2">שיעורי הריבית הם תרחישים להמחשה בלבד, לא הצעות שוק עדכניות. סימון &quot;מעל התקציב&quot; לפי ההחזר המרבי שהגדרתם.</p>
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Panel title="כמה דירה אפשר לקנות?">
          <dl className="flex flex-col gap-3 text-[15px]">
            <Row label="משכנתה מרבית לפי ההחזר המרבי" v={derived.profile.maxAffordableMortgage} />
            <Row label="מחיר דירה מרבי משוער" v={derived.profile.maxAffordablePrice} strong />
            <Row label="הון עצמי זמין לרכישה" v={derived.profile.availableEquityForPurchase} />
          </dl>
          <p className="mt-3 text-[13px] text-ink-2">
            {derived.profile.maxAffordablePriceConstraint === "equity"
              ? "המחיר המרבי מוגבל כאן בהון העצמי, לפי הנחת שיעור המימון."
              : derived.profile.maxAffordablePriceConstraint === "monthlyPayment"
                ? "המחיר המרבי מוגבל כאן בהחזר החודשי המרבי שהגדרתם."
                : "יש להזין החזר חודשי מרבי או רצוי כדי לחשב."}{" "}
            זו הערכת יכולת של משק הבית, לא אישור בנק.
          </p>
        </Panel>

        <div>
          <h3 className="mb-3 text-[20px] font-extrabold text-brand-deep">כל סוגי הדירות במבט אחד</h3>
          <TableScroll label="השוואת מימון בין סוגי הדירות">
            <table className="w-full min-w-[640px] border-collapse">
              <thead>
                <tr>
                  <th scope="col" className={th}>סוג דירה</th>
                  <th scope="col" className={th}>מחיר</th>
                  <th scope="col" className={th}>משכנתה נדרשת</th>
                  <th scope="col" className={th}>שיעור מימון</th>
                  <th scope="col" className={th}>החזר ({f.years || "—"} שנה)</th>
                  <th scope="col" className={th}>מול התקציב</th>
                </tr>
              </thead>
              <tbody>
                {derived.apartments.map((a) => (
                  <tr key={a.apt.id}>
                    <th scope="row" className={`${td} text-start font-bold text-brand-deep`}>{a.title}</th>
                    <td className={td}><V v={a.effectivePrice} /></td>
                    <td className={td}><V v={a.funding.requiredMortgage} /></td>
                    <td className={td}><V v={a.funding.loanToPrice} kind="ratio" /></td>
                    <td className={`${td} font-bold`}><V v={a.funding.monthlyPayment} /></td>
                    <td className={td}>{budgetTag(a.funding.monthlyPayment)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </div>
      </div>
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

