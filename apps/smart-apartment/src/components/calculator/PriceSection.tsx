"use client";

import { maybe } from "@/engine";
import { PRICE_SOURCE_LABELS } from "@/engine";
import { Chapter, Note, Panel, RecordCard, StatusTag, TableScroll, td, th, V } from "../ui";
import { ApartmentPicker } from "./ApartmentPicker";
import { useDerived } from "./useDerived";

export function PriceSection() {
  const derived = useDerived();
  const rows = derived.apartments;
  const sel = derived.selected;

  return (
    <Chapter
      id="prices"
      number="01"
      title="כמה תעלה כל דירה?"
      intro="המחיר הסופי כולל מע״מ, וממנו נגזרים המשכנתה, ההון העצמי והתשואה."
    >
      {/* Narrow screens: one card per apartment type (the table's columns become lines). */}
      <ul aria-label="השוואת מחירי הדירות" className="grid gap-3 md:grid-cols-2 xl:hidden" data-testid="price-cards">
        {rows.map((r) => (
          <RecordCard
            key={r.apt.id}
            title={r.title}
            headlineLabel="מחיר לניתוח"
            headline={<V v={r.effectivePrice} />}
            fields={[
              ["הנחה מחושבת", <V key="d" v={r.discountAmount} />],
              ["מקור המחיר לניתוח", r.effectiveKind ? PRICE_SOURCE_LABELS[r.effectiveKind] : <StatusTag tone="neutral">אין מספיק נתונים</StatusTag>],
            ]}
            more={[
              [
                "מחיר סופי משוער",
                r.price?.status === "complete" ? <V key="f" v={r.price.finalPriceRounded} /> : r.price ? <StatusTag tone="warning">חישוב חלקי</StatusTag> : <V v={null} />,
              ],
              ["מחיר רשמי", <V key="o" v={r.officialGross} />],
              ["שטח עיקרי", <V key="a" v={maybe(r.areas.mainArea)} kind="sqm" />],
              ["שטח משוקלל", <V key="w" v={r.price?.weightedArea} kind="sqm" />],
              ["מחיר בסיס", <V key="b" v={r.price?.basePrice} />],
              ["מחיר עדכני (ייחוס)", <V key="u" v={r.price?.updatedPrice} />],
              [
                "הפרש רשמי מול משוער",
                r.discrepancy ? (
                  <span className={r.discrepancy.significant ? "text-warning" : ""}>
                    <V v={r.discrepancy.difference} />
                    {r.discrepancy.significant && " · פער מהותי"}
                  </span>
                ) : (
                  <V v={null} />
                ),
              ],
            ]}
          />
        ))}
      </ul>

      <div className="hidden xl:block">
      <TableScroll label="טבלת השוואת מחירי הדירות">
        <table className="w-full min-w-[980px] border-collapse">
          <caption className="sr-only">השוואת מחירי הדירות לפי סוג</caption>
          <thead>
            <tr>
              <th scope="col" className={th}>סוג דירה</th>
              <th scope="col" className={th}>חדרים</th>
              <th scope="col" className={th}>שטח עיקרי</th>
              <th scope="col" className={th}>שטח משוקלל</th>
              <th scope="col" className={th}>מחיר בסיס</th>
              <th scope="col" className={th}>מחיר עדכני (ייחוס)</th>
              <th scope="col" className={th}>הנחה מחושבת</th>
              <th scope="col" className={th}>מחיר סופי משוער</th>
              <th scope="col" className={th}>מחיר רשמי</th>
              <th scope="col" className={th}>הפרש</th>
              <th scope="col" className={th}>מחיר לניתוח</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.apt.id} className="align-top">
                <th scope="row" className={`${td} text-start font-bold text-brand-deep`}>{r.title}</th>
                <td className={td}>{r.apt.rooms || "—"}</td>
                <td className={td}><V v={maybe(r.areas.mainArea)} kind="sqm" /></td>
                <td className={td}><V v={r.price?.weightedArea} kind="sqm" /></td>
                <td className={td}><V v={r.price?.basePrice} /></td>
                <td className={td}><V v={r.price?.updatedPrice} /></td>
                <td className={td}><V v={r.discountAmount} /></td>
                <td className={`${td} font-bold`}>
                  {r.price?.status === "complete" ? <V v={r.price.finalPriceRounded} /> : <StatusTag tone="warning">חישוב חלקי</StatusTag>}
                </td>
                <td className={td}><V v={r.officialGross} /></td>
                <td className={td}>
                  {r.discrepancy ? (
                    <span className={r.discrepancy.significant ? "font-semibold text-warning" : ""}>
                      <V v={r.discrepancy.difference} />
                      {r.discrepancy.significant && <span className="sr-only"> (פער מהותי)</span>}
                    </span>
                  ) : (
                    <V v={null} />
                  )}
                </td>
                <td className={td}>
                  {r.effectiveKind ? (
                    <span className="text-[13px] text-ink-2">{PRICE_SOURCE_LABELS[r.effectiveKind]}</span>
                  ) : (
                    <StatusTag tone="neutral">אין מספיק נתונים</StatusTag>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
      </div>
      <p className="mt-2 text-[13px] text-ink-2">כל הסכומים כוללים מע״מ. הפרש = מחיר רשמי פחות מחיר משוער. פער של יותר מ-1% מסומן לבדיקה.</p>

      {/* One explanation, for the apartment chosen here (the prices themselves are listed once, above). */}
      <Panel title="איך חושב המחיר?" className="mt-8">
        <ApartmentPicker label="הצגת החישוב עבור" />
        {sel && (
          <div className="mt-4" data-testid="price-explain">
            {!sel.price ? (
              <p className="text-[15px] text-ink-2">נבחרה שיטת מחיר רשמי בלבד. לא מבוצע חישוב לפי נוסחה.</p>
            ) : sel.price.status !== "complete" ? (
              <ul className="flex flex-col gap-2">
                {sel.price.issues.filter((i) => i.severity === "error").map((i) => (
                  <li key={i.code}><Note tone="warning">{i.message}</Note></li>
                ))}
              </ul>
            ) : (
              <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] lg:items-start">
                <ol className="flex flex-col gap-2 text-[14px]">
                  {sel.price.steps.map((st, idx) => (
                    <li key={idx} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line/70 pb-2 last:border-0">
                      <span>
                        <span className="font-semibold">{st.label}</span>
                        {st.formula && <span className="block text-[13px] text-ink-2" dir="rtl">{st.formula}</span>}
                      </span>
                      <span className="font-bold"><V v={st.value} kind={st.unit === "sqm" ? "sqm" : "ils"} /></span>
                    </li>
                  ))}
                </ol>
                <Note tone="info" title="מה קבע את המחיר הסופי?">
                  {sel.price.bindingExplanation}
                </Note>
              </div>
            )}
          </div>
        )}
        <p className="mt-4 text-[13px] text-ink-2">
          כלל החישוב: {derived.ruleVersion}. מקדמים: שטח עיקרי 100%, מרפסת עד 30 מ״ר 30%, מחסן 40%, חניה 2 מ״ר שווה ערך. כלל ייחוס שטרם אומת מול מסמכי המכרז.
        </p>
      </Panel>
    </Chapter>
  );
}
