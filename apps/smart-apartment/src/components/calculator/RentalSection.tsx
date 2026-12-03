"use client";

import { D, maybe, type Dec } from "@/engine";
import { useCalculator } from "@/lib/calculator/store";
import type { RentalForm } from "@/lib/calculator/state";
import { fmtILS } from "@/lib/format";
import { Chapter, Field, Note, NumInput, Panel, StatusTag, TableScroll, td, th, V } from "../ui";
import { ApartmentPicker } from "./ApartmentPicker";
import { useDerived } from "./useDerived";

const EXPENSES: [keyof RentalForm, string][] = [
  ["maintenance", "תחזוקה"],
  ["insurance", "ביטוח"],
  ["management", "ניהול נכס"],
  ["buildingFees", "ועד בית על הבעלים"],
  ["repairsReserve", "רזרבה לתיקונים"],
  ["taxes", "מסים (אם אומתו)"],
  ["other", "הוצאות אחרות"],
];

export function RentalSection() {
  const r = useCalculator((s) => s.rental);
  const set = useCalculator((s) => s.setRental);
  const setApt = useCalculator((s) => s.setApartment);
  const derived = useDerived();
  const sel = derived.selected;
  const vacancyError = derived.apartments.find((a) => a.rental)?.rental?.issues.find((i) => i.field === "vacantMonthsPerYear" && i.severity === "error")?.message ?? null;

  const maxBar = derived.apartments.reduce<Dec>((m, a) => {
    const rent = maybe(a.apt.monthlyRent);
    const pmt = a.funding.monthlyPayment;
    return D.max(m, rent ?? 0, pmt ?? 0);
  }, new D(0));
  const pct = (v: Dec | null) => (v && maxBar.gt(0) ? Number(v.div(maxBar).times(100).toFixed(2)) : 0);

  const scenarioRows = sel && sel.rentalScenarios.length ? sel.rentalScenarios.map((x) => ({ label: x.label, res: x.result })) : null;

  return (
    <Chapter
      id="rental"
      number="05"
      title="תשואה ותזרים משכירות"
      intro="רלוונטי למי שמתכננים להשכיר את הדירה, לפחות בשלב הראשון. התזרים מתחיל רק אחרי מסירת הדירה והכנתה להשכרה, ולא בתקופת הבנייה."
    >
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Panel title="הנחות להשכרה">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="חודשים בשנה בלי שוכר" error={vacancyError}>
              {({ id, describedBy }) => (
                <NumInput id={id} describedBy={describedBy} unit="חוד׳" value={r.vacantMonths} onChange={(v) => set("vacantMonths", v)} invalid={!!vacancyError} />
              )}
            </Field>
            {EXPENSES.map(([k, label]) => (
              <Field key={k} label={label} hint="בחודש">
                {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} unit="₪" value={r[k]} onChange={(v) => set(k, v)} />}
              </Field>
            ))}
            <Field label="שיפוץ לפני השכרה" hint="חד-פעמי">
              {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} unit="₪" value={r.renovation} onChange={(v) => set("renovation", v)} />}
            </Field>
            <Field label="ריהוט" hint="חד-פעמי">
              {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} unit="₪" value={r.furnishing} onChange={(v) => set("furnishing", v)} />}
            </Field>
          </div>
          <p className="mt-4 text-[13px] text-ink-2">הוצאה שלא הוזנה לא נחשבת כאפס. היא מופיעה בתוצאות כ&quot;לא כולל&quot;.</p>
        </Panel>

        <div className="flex flex-col gap-6">
          <div>
            <h3 className="mb-3 text-[20px] font-extrabold text-brand-deep">שכר דירה מול החזר המשכנתה</h3>
            <TableScroll label="תשואה ותזרים לפי סוג דירה">
              <table className="w-full min-w-[1060px] border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className={th}>סוג דירה</th>
                    <th scope="col" className={th}>שכר דירה צפוי</th>
                    <th scope="col" className={th}>תשואה ברוטו</th>
                    <th scope="col" className={th}>תשואה נטו לפני מימון</th>
                    <th scope="col" className={th}>החזר משכנתה</th>
                    <th scope="col" className={th}>הכנסה ממוצעת בחודש</th>
                    <th scope="col" className={th}>הוצאות בחודש</th>
                    <th scope="col" className={th}>תזרים חודשי</th>
                    <th scope="col" className={th}>תזרים שנתי</th>
                    <th scope="col" className={th}>שכר דירה לאיזון</th>
                  </tr>
                </thead>
                <tbody>
                  {derived.apartments.map((a) => {
                    const res = a.rental;
                    const cf = res?.monthlyCashFlow ?? null;
                    return (
                      <tr key={a.apt.id}>
                        <th scope="row" className={`${td} text-start font-bold text-brand-deep`}>{a.title}</th>
                        <td className={`${td} w-40`}>
                          <NumInput ariaLabel={`שכר דירה חודשי צפוי — ${a.title}`} unit="₪" value={a.apt.monthlyRent} onChange={(v) => setApt(a.apt.id, "monthlyRent", v)} />
                        </td>
                        <td className={td}><V v={res?.grossYield} kind="pct" /></td>
                        <td className={td}><V v={res?.netYieldBeforeFinancing} kind="pct" /></td>
                        <td className={td}><V v={a.funding.monthlyPayment} /></td>
                        <td className={td}><V v={res?.averageEffectiveMonthlyRent} /></td>
                        <td className={td}><V v={res?.monthlyOperatingExpenses} /></td>
                        <td className={`${td} font-bold ${cf && cf.isNegative() ? "text-negative" : cf ? "text-positive" : ""}`}>
                          <V v={cf} />
                          {cf && <span className="sr-only">{cf.isNegative() ? " (תזרים שלילי)" : " (תזרים חיובי)"}</span>}
                        </td>
                        <td className={td}><V v={res?.annualCashFlow} /></td>
                        <td className={td}><V v={res?.breakEvenMonthlyRent} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TableScroll>
            <p className="mt-2 text-[13px] text-ink-2">
              תשואה ברוטו = שכר דירה שנתי ÷ מחיר הרכישה. תשואה נטו לפני מימון מתעלמת מהמשכנתה. התזרים החודשי כולל את החזר המשכנתה. לא נכללת עליית ערך עתידית.
            </p>
          </div>

          <Panel title="השוואה חזותית: שכירות מול החזר">
            <figure>
              <figcaption className="sr-only">
                {derived.apartments.map((a) => `${a.title}: שכר דירה ${fmtILS(maybe(a.apt.monthlyRent))}, החזר ${fmtILS(a.funding.monthlyPayment)}`).join(". ")}
              </figcaption>
              <ul aria-hidden className="flex flex-col gap-4">
                {derived.apartments.map((a) => (
                  <li key={a.apt.id} className="grid grid-cols-[88px_1fr] items-center gap-3 text-[13px]">
                    <span className="font-bold text-brand-deep">{a.title}</span>
                    <div className="flex flex-col gap-1">
                      <div className="h-3 rounded-[2px] bg-turquoise" style={{ width: `${pct(maybe(a.apt.monthlyRent))}%` }} />
                      <div className="h-3 rounded-[2px] bg-brand-deep" style={{ width: `${pct(a.funding.monthlyPayment)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              <div aria-hidden className="mt-4 flex flex-wrap gap-5 text-[13px] text-ink-2">
                <span className="flex items-center gap-2"><span className="inline-block h-3 w-6 rounded-[2px] bg-turquoise" />שכר דירה חודשי</span>
                <span className="flex items-center gap-2"><span className="inline-block h-3 w-6 rounded-[2px] bg-brand-deep" />החזר משכנתה חודשי</span>
              </div>
            </figure>
          </Panel>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col gap-4">
          <ApartmentPicker label="דירה לבדיקת תרחישים" />
          {sel?.rental ? (
            <>
              {sel.rental.requiredMonthlyContribution && sel.rental.requiredMonthlyContribution.gt(0) ? (
                <Note tone="warning" title="נדרשת השלמה חודשית">
                  לפי ההנחות, תצטרכו להוסיף בממוצע <V v={sel.rental.requiredMonthlyContribution} /> בחודש מעבר לשכר הדירה.
                </Note>
              ) : sel.rental.monthlyCashFlow ? (
                <Note tone="positive">שכר הדירה הממוצע מכסה את ההחזר וההוצאות שהוזנו.</Note>
              ) : null}
              {sel.rental.cashOnCashReturn && (
                <p className="text-[15px]">
                  תשואה על ההון המושקע (אחרי מימון): <strong><V v={sel.rental.cashOnCashReturn} kind="pct" /></strong>
                </p>
              )}
              {sel.rental.excludedCosts.length > 0 && (
                <Note tone="info" title="לא נכלל בחישוב">
                  {sel.rental.excludedCosts.join(", ")}.
                </Note>
              )}
            </>
          ) : (
            <Note tone="info">כדי לחשב תשואה ותזרים, הזינו שכר דירה חודשי צפוי לסוג הדירה. המחשבון לא מניח מחירי שכירות.</Note>
          )}
        </div>
        <div>
          <h3 className="mb-3 text-[20px] font-extrabold text-brand-deep">תרחישים פחות טובים {sel ? `— ${sel.title}` : ""}</h3>
          {scenarioRows ? (
            <TableScroll label="תרחישי רגישות לתזרים">
              <table className="w-full min-w-[560px] border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className={th}>תרחיש</th>
                    <th scope="col" className={th}>תזרים חודשי</th>
                    <th scope="col" className={th}>השלמה חודשית</th>
                    <th scope="col" className={th}>מצב</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-cyan-light/40">
                    <th scope="row" className={`${td} text-start font-bold`}>התרחיש הבסיסי</th>
                    <td className={td}><V v={sel!.rental!.monthlyCashFlow} /></td>
                    <td className={td}><V v={sel!.rental!.requiredMonthlyContribution} /></td>
                    <td className={td}>{cfTag(sel!.rental!.monthlyCashFlow)}</td>
                  </tr>
                  {scenarioRows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" className={`${td} text-start font-semibold`}>{row.label}</th>
                      <td className={td}><V v={row.res.monthlyCashFlow} /></td>
                      <td className={td}><V v={row.res.requiredMonthlyContribution} /></td>
                      <td className={td}>{cfTag(row.res.monthlyCashFlow)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
          ) : (
            <p className="rounded-[12px] border border-dashed border-line p-5 text-[15px] text-ink-2">התרחישים יוצגו אחרי שתזינו שכר דירה ויהיו מספיק נתונים לחישוב המשכנתה.</p>
          )}
          <p className="mt-2 text-[13px] text-ink-2">כל התחזיות הן הנחות להמחשה. מומלץ לבדוק את שכר הדירה מול מקור עדכני לאזור.</p>
        </div>
      </div>
    </Chapter>
  );
}

function cfTag(v: Dec | null) {
  if (!v) return <StatusTag tone="neutral">אין מספיק נתונים</StatusTag>;
  return v.isNegative() ? <StatusTag tone="negative">תזרים שלילי</StatusTag> : <StatusTag tone="positive">תזרים חיובי</StatusTag>;
}
