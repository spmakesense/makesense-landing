"use client";

import { D, maybe, type Dec } from "@/engine";
import { PRICE_SOURCE_LABELS } from "@/engine";
import { fmtILS } from "@/lib/format";
import { Chapter, Note, Panel, RecordCard, StatusTag, TableScroll, td, th, V } from "../ui";
import { useDerived } from "./useDerived";

export function PriceSection() {
  const derived = useDerived();
  const rows = derived.apartments;
  const maxPrice = rows.reduce<Dec>((m, r) => {
    const v = r.price?.basePrice ?? r.effectivePrice;
    return v && v.gt(m) ? v : m;
  }, new D(0));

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

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Panel title="השוואה חזותית">
          <figure>
            <figcaption className="sr-only">
              {rows
                .map((r) => {
                  const base = r.price?.basePrice ?? null;
                  const disc = base && r.effectivePrice && base.gt(r.effectivePrice) ? base.minus(r.effectivePrice) : null;
                  return `${r.title}: מחיר בסיס ${fmtILS(base)}, הנחה ${fmtILS(disc)}, מחיר לניתוח ${fmtILS(r.effectivePrice)}`;
                })
                .join(". ")}
            </figcaption>
            <ul aria-hidden className="flex flex-col gap-5">
              {rows.map((r) => {
                const base = r.price?.basePrice ?? null;
                const eff = r.effectivePrice;
                // Discount shown = base price (before discount) − price used for analysis.
                const discount = base && eff && base.gt(eff) ? base.minus(eff) : null;
                const pct = (v: Dec | null) => (v && maxPrice.gt(0) ? Number(v.div(maxPrice).times(100).toFixed(2)) : 0);
                return (
                  <li key={r.apt.id}>
                    <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[14px]">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-bold text-brand-deep">{r.title}</span>
                        {discount && (
                          <span className="tabular rounded-full bg-positive-bg px-2 py-0.5 text-[13px] font-bold text-positive">
                            {fmtILS(discount)} הנחה
                          </span>
                        )}
                      </span>
                      <span className="font-bold"><V v={eff} /></span>
                    </div>
                    <div className="relative h-7 rounded-[4px] bg-page">
                      {base && <div className="absolute inset-y-0 start-0 rounded-[4px] bg-cyan-light" style={{ width: `${pct(base)}%` }} />}
                      {eff && <div className="absolute inset-y-1.5 start-0 rounded-[3px] bg-brand" style={{ width: `${pct(eff)}%` }} />}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div aria-hidden className="mt-5 flex flex-wrap gap-5 text-[13px] text-ink-2">
              <span className="flex items-center gap-2"><span className="inline-block h-3 w-6 rounded-[2px] bg-brand" />מחיר לניתוח</span>
              <span className="flex items-center gap-2"><span className="inline-block h-3 w-6 rounded-[2px] bg-cyan-light" />מחיר בסיס לפני הנחה</span>
            </div>
          </figure>
        </Panel>

        <Panel title="איך חושב המחיר?">
          <div className="flex flex-col gap-3">
            {rows.map((r) => (
              <details key={r.apt.id} className="group rounded-[10px] border border-line">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 text-[16px] font-bold text-brand-deep">
                  {r.title}
                  <span className="text-[14px] font-medium text-ink-2 group-open:hidden">הצגת החישוב</span>
                </summary>
                <div className="border-t border-line px-4 py-3">
                  {!r.price ? (
                    <p className="text-[15px] text-ink-2">נבחרה שיטת מחיר רשמי בלבד. לא מבוצע חישוב לפי נוסחה.</p>
                  ) : r.price.status !== "complete" ? (
                    <ul className="flex flex-col gap-2">
                      {r.price.issues.filter((i) => i.severity === "error").map((i) => (
                        <li key={i.code}><Note tone="warning">{i.message}</Note></li>
                      ))}
                    </ul>
                  ) : (
                    <>
                      <ol className="flex flex-col gap-2 text-[14px]">
                        {r.price.steps.map((s, idx) => (
                          <li key={idx} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line/70 pb-2 last:border-0">
                            <span>
                              <span className="font-semibold">{s.label}</span>
                              {s.formula && <span className="block text-[13px] text-ink-2" dir="rtl">{s.formula}</span>}
                            </span>
                            <span className="font-bold"><V v={s.value} kind={s.unit === "sqm" ? "sqm" : "ils"} /></span>
                          </li>
                        ))}
                      </ol>
                      <Note tone="info" className="mt-3" title="מה קבע את המחיר הסופי?">
                        {r.price.bindingExplanation}
                      </Note>
                    </>
                  )}
                </div>
              </details>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-ink-2">
            כלל החישוב: {derived.ruleVersion}. מקדמים: שטח עיקרי 100%, מרפסת עד 30 מ״ר 30%, מחסן 40%, חניה 2 מ״ר שווה ערך. כלל ייחוס שטרם אומת מול מסמכי המכרז.
          </p>
        </Panel>
      </div>
    </Chapter>
  );
}
