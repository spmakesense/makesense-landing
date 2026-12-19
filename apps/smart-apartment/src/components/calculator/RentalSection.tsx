"use client";

import { D, maybe, type Dec } from "@/engine";
import { useCalculator } from "@/lib/calculator/store";
import type { RentalForm } from "@/lib/calculator/state";
import { fmtILS } from "@/lib/format";
import { Chapter, Collapsible, Field, Note, NumInput, Panel, RecordCard, StatusTag, TableScroll, td, th, V } from "../ui";
import { ApartmentPicker } from "./ApartmentPicker";
import { ExpenseList } from "./ExpenseList";
import { RENT_PER_TYPE_HELP } from "@/content/fieldHelp";
import { SectionLink } from "./SectionLink";
import { useDerived } from "./useDerived";

// Compact cells so the scenario table fits a 390px phone (labels and tags may wrap; numbers do not).
const thc = "bg-page px-1.5 py-2 text-start text-[12px] font-bold text-ink-2 md:px-3 md:text-[13px]";
const tdc = "border-t border-line px-1.5 py-2 text-[12.5px] leading-snug md:px-3 md:text-[14px]";
const tdn = `${tdc} tabular whitespace-nowrap`;

const EXPENSES: [keyof RentalForm, string, string][] = [
  ["maintenance", "תחזוקה", ""],
  ["insurance", "ביטוח", "מבנה וצד ג׳"],
  ["management", "ניהול נכס", "אם יש"],
  ["buildingFees", "ועד בית על הבעלים", ""],
  ["repairsReserve", "רזרבה לתיקונים", ""],
  ["taxes", "מסים", "רק אם אומתו"],
  ["other", "הוצאות אחרות", ""],
];

export function RentalSection({ part }: { part: "setup" | "results" }) {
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

  if (part === "setup")
    return (
    <Chapter
      id="rental-setup"
      number="05"
      title="הנחות להשכרה"
      intro="למי שמתכננים להשכיר: שכר דירה צפוי לכל סוג דירה, חודשים בלי שוכר והוצאות. אפשר לדלג אם לא מתכננים להשכיר."
    >
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <Panel title="שכר דירה חודשי צפוי">
          <ExpenseList
            testId="rental-rents"
            items={derived.apartments.map((a) => ({ key: a.apt.id, label: a.title, value: a.apt.monthlyRent, info: RENT_PER_TYPE_HELP }))}
            onChange={(id, v) => setApt(id, "monthlyRent", v)}
          />
          <p className="mt-3 text-[13px] text-ink-2">המחשבון לא מניח מחירי שכירות. מומלץ לבדוק מול מקור עדכני לאזור.</p>
        </Panel>
        <Panel title="חודשים בלי שוכר והוצאות">
          <Field label="חודשים בשנה בלי שוכר" hint="תקופה ריקה בין שוכרים" error={vacancyError}>
            {({ id, describedBy }) => (
              <div className="max-w-[190px]">
                <NumInput id={id} describedBy={describedBy} unit="חוד׳" value={r.vacantMonths} onChange={(v) => set("vacantMonths", v)} invalid={!!vacancyError} />
              </div>
            )}
          </Field>
          <div className="mt-4 flex flex-col gap-4">
            <ExpenseList
              title="הוצאות חודשיות (₪ בחודש)"
              testId="rental-monthly"
              items={EXPENSES.map(([k, label, hint]) => ({ key: k, label, hint: hint || undefined, value: r[k] }))}
              onChange={(k, v) => set(k as keyof RentalForm, v)}
            />
            <ExpenseList
              title="הוצאות חד-פעמיות"
              items={[
                { key: "renovation", label: "שיפוץ לפני השכרה", value: r.renovation },
                { key: "furnishing", label: "ריהוט", value: r.furnishing },
              ]}
              onChange={(k, v) => set(k as keyof RentalForm, v)}
            />
          </div>
          <p className="mt-4 text-[13px] text-ink-2">הוצאה שלא הוזנה לא נחשבת כאפס. היא מופיעה בתוצאות כ&quot;לא כולל&quot;.</p>
        </Panel>
      </div>
    </Chapter>
    );

  return (
    <Chapter
      id="rental"
      number="04"
      title="שווה להשכיר?"
      intro="תשואה ותזרים חודשי למי שמתכננים להשכיר. ההכנסה מתחילה רק אחרי מסירת הדירה."
    >
      <div>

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

      <div className="mt-8">
            <h3 className="mb-3 text-[20px] font-extrabold text-brand-deep">שכר דירה מול החזר המשכנתה</h3>
            {/* Narrow screens: one card per apartment type, with the rent input on the card. */}
            <ul aria-label="תשואה ותזרים לפי סוג דירה" className="grid gap-3 md:grid-cols-2 xl:hidden" data-testid="rental-cards">
              {derived.apartments.map((a) => {
                const res = a.rental;
                const cf = res?.monthlyCashFlow ?? null;
                return (
                  <RecordCard
                    key={a.apt.id}
                    level={4}
                    title={a.title}
                    headlineLabel="תזרים חודשי"
                    headline={
                      <span className={cf && cf.isNegative() ? "text-negative" : cf ? "text-positive" : ""}>
                        <V v={cf} />
                      </span>
                    }
                    fields={[
                      ["שכר דירה צפוי", <V key="r" v={maybe(a.apt.monthlyRent)} />],
                      ["החזר משכנתה", <V key="p" v={a.funding.monthlyPayment} />],
                      ["תשואה ברוטו", <V key="g" v={res?.grossYield} kind="pct" />],
                      ["מצב", cfTag(cf)],
                    ]}
                    more={[
                      ["תשואה נטו לפני מימון", <V key="n" v={res?.netYieldBeforeFinancing} kind="pct" />],
                      ["הכנסה ממוצעת בחודש", <V key="i" v={res?.averageEffectiveMonthlyRent} />],
                      ["הוצאות בחודש", <V key="e" v={res?.monthlyOperatingExpenses} />],
                      ["תזרים שנתי", <V key="y" v={res?.annualCashFlow} />],
                      ["שכר דירה לאיזון", <V key="b" v={res?.breakEvenMonthlyRent} />],
                    ]}
                  />
                );
              })}
            </ul>
            <div className="hidden xl:block">
            <TableScroll label="תשואה ותזרים לפי סוג דירה">
              <table className="w-full min-w-[980px] border-collapse">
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
                        <td className={td}><V v={maybe(a.apt.monthlyRent)} /></td>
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
            </div>
            <p className="mt-2 text-[13px] text-ink-2">
              תשואה ברוטו = שכר דירה שנתי ÷ מחיר הרכישה. תשואה נטו לפני מימון מתעלמת מהמשכנתה. התזרים החודשי כולל את החזר המשכנתה. לא נכללת עליית ערך עתידית.
            </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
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
            <Note tone="info">
              כדי לחשב תשואה ותזרים, הזינו שכר דירה חודשי צפוי לסוג הדירה ב
              <SectionLink to="rental-setup" className="font-semibold text-brand underline underline-offset-2">הנחות להשכרה</SectionLink>. המחשבון לא מניח מחירי שכירות.
            </Note>
          )}
        </div>
        <Collapsible title={`ניתוח רגישות: תרחישים פחות טובים${sel ? ` · ${sel.title}` : ""}`} meta="פתיחה" testId="rental-sensitivity">
          {scenarioRows ? (
            <div role="region" aria-label="תרחישי רגישות לתזרים" tabIndex={0} className="relative overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th scope="col" className={thc}>תרחיש</th>
                    <th scope="col" className={thc}>תזרים חודשי</th>
                    <th scope="col" className={thc}>השלמה חודשית</th>
                    <th scope="col" className={thc}>מצב</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-cyan-light/40">
                    <th scope="row" className={`${tdc} text-start font-bold`}>התרחיש הבסיסי</th>
                    <td className={tdn}><V v={sel!.rental!.monthlyCashFlow} /></td>
                    <td className={tdn}><V v={sel!.rental!.requiredMonthlyContribution} /></td>
                    <td className={tdc}>{cfTag(sel!.rental!.monthlyCashFlow)}</td>
                  </tr>
                  {scenarioRows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" className={`${tdc} text-start font-semibold`}>{row.label}</th>
                      <td className={tdn}><V v={row.res.monthlyCashFlow} /></td>
                      <td className={tdn}><V v={row.res.requiredMonthlyContribution} /></td>
                      <td className={tdc}>{cfTag(row.res.monthlyCashFlow)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-[15px] text-ink-2">התרחישים יוצגו אחרי שתזינו שכר דירה ויהיו מספיק נתונים לחישוב המשכנתה.</p>
          )}
          <p className="mt-3 text-[13px] text-ink-2">כל התחזיות הן הנחות להמחשה. מומלץ לבדוק את שכר הדירה מול מקור עדכני לאזור.</p>
        </Collapsible>
      </div>
    </Chapter>
  );
}

function cfTag(v: Dec | null) {
  if (!v) return <StatusTag tone="neutral">אין מספיק נתונים</StatusTag>;
  return v.isNegative() ? <StatusTag tone="negative">תזרים שלילי</StatusTag> : <StatusTag tone="positive">תזרים חיובי</StatusTag>;
}
