"use client";

import { HOUSING_PROGRAMS, maybe, PRICE_SOURCE_LABELS, PRICE_TARGET_3_REFERENCE_V1 as RULE, type Dec } from "@/engine";
import type { Derived } from "@/lib/calculator/derive";
import { defaultReportOptions, type CalculatorState } from "@/lib/calculator/state";
import { fmtNum } from "@/lib/format";
import { ADVISOR } from "@/lib/brand";
import { GUIDE, SELECTION_DAY_CHECKLIST, SELECTION_DAY_INTRO } from "@/lib/content/guide";
import { GeometricBand, V } from "../ui";
import { CashflowChart } from "../calculator/CashflowChart";
import { CashflowPeriodsTable } from "../calculator/CashflowPeriodsTable";
import { ASSET } from "@/lib/assets";

const tdc = "border-b border-line px-2 py-1.5 text-[12.5px] tabular whitespace-nowrap";
const thc = "border-b-2 border-brand px-2 py-1.5 text-start text-[12px] font-bold text-brand-deep whitespace-nowrap";

function H({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <h2 className="mb-3 mt-8 flex items-baseline gap-3 border-b-2 border-brand pb-1.5 text-[20px] font-black text-brand-deep">
      <span className="text-turquoise-ink">{n}</span>
      {children}
    </h2>
  );
}

function KV({ label, v, kind = "ils" }: { label: string; v: Dec | null; kind?: "ils" | "ratio" | "pct" }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-1.5 text-[13px]">
      <dt className="text-ink-2">{label}</dt>
      <dd className="font-bold">
        <V v={v} kind={kind} />
      </dd>
    </div>
  );
}

export function ReportDocument({ state, derived, generatedAt }: { state: CalculatorState; derived: Derived; generatedAt: Date }) {
  const p = state.project;
  const f = state.finance;
  const prof = derived.profile;
  const sel = derived.selected;
  const programLabel = HOUSING_PROGRAMS.find((x) => x.id === p.program)?.label ?? "";
  const hasRental = derived.apartments.some((a) => a.rental);
  const dateText = new Intl.DateTimeFormat("he-IL", { dateStyle: "long" }).format(generatedAt);
  const unverified: string[] = [
    "כלל התמחור של מחיר מטרה 3.0 הוא כלל ייחוס שטרם אומת מול מסמכי המכרז.",
    `שיעור המע״מ (${p.vatPercent || "—"}%) לא אומת עבור המכרז.`,
    f.financingRule === "ratio" ? `ההון העצמי הנדרש מחושב לפי שיעור מימון של ${f.financingRatioPercent || "—"}%, להמחשה.` : "ההון העצמי הנדרש מחושב לפי מדרגות לזוכי הגרלה: עד 1,675,000 ₪ הון עצמי 100,000 ₪, עד 2,100,000 ₪ 10%, ומעל 25%.",
    `הריבית (${f.ratePercent || "—"}%) היא הנחה להמחשה ואינה הצעה של בנק.`,
  ];
  if (state.isExample) unverified.unshift("הדוח מבוסס על נתוני דוגמה סינתטיים ולא על נתוני הגרלה אמיתיים.");
  if (p.grantAmount && !p.grantVerified) unverified.push("המענק לא אומת ולכן לא קוזז מהמשכנתה.");
  const notes = state.notes ?? { notes: "", meetingSummary: "" };
  const show = { ...defaultReportOptions(), ...(state.reportOptions ?? {}) };
  const hasNotes = show.notes && (notes.notes.trim() !== "" || notes.meetingSummary.trim() !== "");
  const c = derived.contractor;
  // Section numbers follow the sections actually shown.
  let sectionNo = 0;
  const next = () => String(++sectionNo).padStart(2, "0");

  return (
    <article className="min-w-[760px] bg-surface text-ink print:min-w-0" dir="rtl" lang="he">
      {/* 01 Cover */}
      <header className="avoid-break">
        <div className="flex items-start justify-between gap-6 bg-brand-deep px-8 py-8 text-white">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSET.logoMarkWhite} alt="MAKE SENSE" className="h-10 w-auto" />
            <h1 className="mt-6 text-[32px] font-black leading-tight">תוכנית אישית לבחירת דירה</h1>
            <p className="mt-2 text-[15px] text-white/85">דוח מחשבון ציבורי · בוחרים דירה נכון</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-1 text-[13px]">
              <dt className="text-white/70">פרויקט</dt>
              <dd className="font-semibold">{p.projectName || "—"}</dd>
              <dt className="text-white/70">תוכנית</dt>
              <dd className="font-semibold">{programLabel}</dd>
              <dt className="text-white/70">מספר הגרלה</dt>
              <dd className="font-semibold">{p.lotteryNumber || "—"}</dd>
              <dt className="text-white/70">תאריך הדוח</dt>
              <dd className="font-semibold">{dateText}</dd>
            </dl>
          </div>
          <figure className="hidden w-32 shrink-0 sm:block print:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSET.portrait} alt="" className="h-40 w-full rounded-t-[8px] bg-white object-cover object-top" />
            <figcaption className="bg-brand px-2 py-1.5 text-[12px]">
              <span className="block font-bold">{ADVISOR.name}</span>
              <span className="text-white/80">{ADVISOR.title}</span>
            </figcaption>
          </figure>
        </div>
        <GeometricBand className="!h-5" />
      </header>

      <div className="px-8 pb-8">
        {state.isExample && (
          <p className="mt-6 rounded-[8px] border border-warning/40 bg-warning-bg px-4 py-2 text-[13px] font-semibold">
            הדוח מבוסס על נתוני דוגמה סינתטיים. אין להסתמך עליו לגבי הגרלה אמיתית.
          </p>
        )}

        {/* 02 Executive summary */}
        <section className="avoid-break">
          <H n={next()}>תמונת מצב</H>
          <dl className="grid gap-x-10 sm:grid-cols-2 print:grid-cols-2">
            <KV label="הון עצמי זמין כעת" v={maybe(f.availableEquity)} />
            <KV label="הון עצמי זמין לרכישה" v={prof.availableEquityForPurchase} />
            <KV label="החזר חודשי רצוי" v={maybe(f.desiredPayment)} />
            <KV label="הכנסה חודשית נטו" v={maybe(f.monthlyNetIncome)} />
            <KV label="התחייבויות חודשיות" v={maybe(f.existingObligations)} />
            <KV label={`החזר חודשי מרבי (${f.paymentCapPercent || "—"}% מההכנסה הפנויה)`} v={derived.maxPayment} />
            <KV label="משכנתה מרבית לפי ההכנסה" v={derived.income.maxMortgage} />
            <KV label="הכנסה נדרשת למשכנתה המבוקשת" v={derived.income.requiredIncome} />
            <KV label="כרית ביטחון" v={maybe(f.financialReserve)} />
            <KV label="הוצאות רכישה" v={derived.acquisition.total} />
          </dl>
          {derived.acquisition.lines.length > 0 && (
            <div className="mt-3" data-testid="report-acquisition">
              <p className="text-[13px] font-bold">פירוט הוצאות רכישה</p>
              <dl className="grid gap-x-10 sm:grid-cols-2 print:grid-cols-2">
                {derived.acquisition.lines.map((l) => (
                  <KV key={l.key} label={l.label} v={l.amount} />
                ))}
              </dl>
            </div>
          )}
          <p className="mt-3 text-[12.5px] text-ink-2">{prof.financingVerificationMessage} ההערכות מבוססות על הנחות להמחשה ואינן אישור למימון.</p>
        </section>

        {hasNotes && (
          <section className="avoid-break" data-testid="report-notes">
            <H n={next()}>הערות וסיכום פגישה</H>
            <div className="grid gap-6 sm:grid-cols-2 print:grid-cols-2">
              {notes.notes.trim() && (
                <div>
                  <h3 className="text-[14px] font-extrabold text-brand-deep">הערות</h3>
                  <p className="mt-1 whitespace-pre-line break-words text-[13px] leading-relaxed">{notes.notes}</p>
                </div>
              )}
              {notes.meetingSummary.trim() && (
                <div>
                  <h3 className="text-[14px] font-extrabold text-brand-deep">סיכום הפגישה והצעדים הבאים</h3>
                  <p className="mt-1 whitespace-pre-line break-words text-[13px] leading-relaxed">{notes.meetingSummary}</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Price calculation */}
        {show.prices && (
        <section data-testid="report-prices">
          <H n={next()}>חישוב מחיר הדירה</H>
          <dl className="grid gap-x-10 sm:grid-cols-2 print:grid-cols-2">
            <KV label="מחיר בסיס למ״ר ללא מע״מ" v={maybe(p.basePriceNet)} />
            <KV label="מחיר עדכני למ״ר ללא מע״מ" v={maybe(p.updatedPriceNet)} />
            <KV label="שיעור מע״מ" v={maybe(p.vatPercent)} kind="pct" />
            <KV label="אחוז הנחה" v={maybe(p.discountPercent)} kind="pct" />
            <KV label="תקרת הנחה" v={maybe(p.discountCap)} />
            <KV label="מחיר בסיס למ״ר כולל מע״מ" v={derived.apartments[0]?.price?.grossBasePricePerSqm ?? null} />
          </dl>
          <p className="mt-2 text-[12px] text-ink-2">
            מקדמים: שטח עיקרי 100% · מרפסת עד {RULE.coefficients.balconyThreshold} מ״ר 30% · מחסן 40% · חניה 2 מ״ר שווה ערך. גרסת כלל: {RULE.version}. מקור המחיר: {p.priceSource || "—"}.
          </p>
          <table className="rpt-table mt-3 w-full border-collapse avoid-break">
            <thead>
              <tr>
                <th className={thc}>סוג דירה</th>
                <th className={thc}>שטח משוקלל</th>
                <th className={thc}>מחיר בסיס</th>
                <th className={thc}>מחיר משוער</th>
                <th className={thc}>מחיר רשמי</th>
                <th className={thc}>מחיר לניתוח</th>
              </tr>
            </thead>
            <tbody>
              {derived.apartments.map((a) => (
                <tr key={a.apt.id}>
                  <td className={`${tdc} font-bold`}>{a.title}</td>
                  <td className={tdc}><V v={a.price?.weightedArea} kind="sqm" /></td>
                  <td className={tdc}><V v={a.price?.basePrice} /></td>
                  <td className={tdc}>{a.price?.status === "complete" ? <V v={a.price.finalPriceRounded} /> : "חישוב חלקי"}</td>
                  <td className={tdc}><V v={a.officialGross} /></td>
                  <td className={tdc}>
                    <V v={a.effectivePrice} />
                    {a.effectiveKind && <span className="block text-[11px] text-ink-2">{PRICE_SOURCE_LABELS[a.effectiveKind]}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        )}

        {/* Mortgage */}
        {show.mortgage && (
        <section data-testid="report-mortgage">
          <H n={next()}>ניתוח משכנתה</H>
          <table className="rpt-table w-full border-collapse avoid-break">
            <thead>
              <tr>
                <th className={thc}>סוג דירה</th>
                <th className={thc}>משכנתה נדרשת</th>
                <th className={thc}>שיעור מימון</th>
                <th className={thc}>פער הון עצמי</th>
                {derived.terms.map((t) => <th key={t} className={thc}>{t} שנה</th>)}
              </tr>
            </thead>
            <tbody>
              {derived.apartments.map((a) => (
                <tr key={a.apt.id}>
                  <td className={`${tdc} font-bold`}>{a.title}</td>
                  <td className={tdc}><V v={a.funding.requiredMortgage} /></td>
                  <td className={tdc}><V v={a.funding.loanToPrice} kind="ratio" /></td>
                  <td className={tdc}><V v={a.funding.equityShortfall} /></td>
                  {derived.terms.map((t) => (
                    <td key={t} className={tdc}><V v={a.funding.termPayments.find((x) => x.years === t)?.monthlyPayment ?? null} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[12px] text-ink-2">
            ריבית להמחשה {f.ratePercent || "—"}%, לוח שפיצר. ההחזר אינו כולל: {prof.excludedCosts.join(", ")}.
          </p>
          {sel?.sensitivity && (
            <div className="avoid-break">
              <h3 className="mb-2 mt-5 text-[15px] font-extrabold text-brand-deep">רגישות לריבית — {sel.title}</h3>
              <table className="rpt-table w-full border-collapse">
                <thead>
                  <tr>
                    <th className={thc}>ריבית</th>
                    {derived.terms.map((t) => <th key={t} className={thc}>{t} שנה</th>)}
                  </tr>
                </thead>
                <tbody>
                  {sel.sensitivity.map((row, i) => (
                    <tr key={i}>
                      <td className={`${tdc} font-bold`}><V v={row[0]!.annualRate.times(100)} kind="pct" digits={1} /></td>
                      {row.map((c) => (
                        <td key={c.years} className={`${tdc} ${c.exceedsBudget ? "font-bold text-negative" : ""}`}>
                          <V v={c.monthlyPayment} />
                          {c.exceedsBudget ? " *" : ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-1 text-[11.5px] text-ink-2">* מעל ההחזר החודשי המרבי שהוגדר.</p>
            </div>
          )}
        </section>
        )}

        {/* Affordability */}
        {show.affordability && (
          <section className="avoid-break" data-testid="report-affordability">
            <H n={next()}>איזו דירה אפשר לקנות</H>
            <dl className="grid gap-x-10 sm:grid-cols-2 print:grid-cols-2">
              <KV label="מחיר דירה מרבי משוער" v={prof.maxAffordablePrice} />
              <KV label="משכנתה מרבית לפי ההחזר" v={prof.maxAffordableMortgage} />
            </dl>
            {derived.apartments.some((a) => a.withinMaxPrice !== null) && (
              <p className="mt-2 text-[13px]">
                <span className="font-bold">בטווח המחיר המשוער: </span>
                {derived.apartments.filter((a) => a.withinMaxPrice).map((a) => a.title).join(", ") || "אף אחד מסוגי הדירות"}
              </p>
            )}
            <p className="mt-2 text-[12px] text-ink-2">{prof.financingVerificationMessage}</p>
          </section>
        )}

        {/* Contractor payment schedule */}
        {show.schedule && sel && c.totals.amount !== null && (
          <section className="avoid-break" data-testid="report-schedule">
            <H n={next()}>לוח תשלומים לקבלן — {sel.title}</H>
            <table className="rpt-table w-full border-collapse">
              <thead>
                <tr>
                  {["תשלום", "אחוז", "מועד משוער", "סכום", "מהון עצמי", "ממשכנתה", "הצמדה משוערת", "סה״כ עם הצמדה"].map((h) => (
                    <th key={h} className={thc}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.rows.map((r) => (
                  <tr key={r.id}>
                    <td className={`${tdc} font-bold`}>{r.label}</td>
                    <td className={tdc}>{fmtNum(r.percent, 0)}%</td>
                    <td className={tdc}>{r.month === null ? "—" : r.month.isZero() ? "בחתימה" : `חודש ${fmtNum(r.month, 1)}`}</td>
                    <td className={tdc}><V v={r.amount} /></td>
                    <td className={tdc}><V v={r.fromEquity} /></td>
                    <td className={tdc}><V v={r.fromMortgage} /></td>
                    <td className={tdc}>{r.linked ? <V v={r.indexation} /> : "לא צמוד"}</td>
                    <td className={tdc}><V v={r.totalWithIndexation} /></td>
                  </tr>
                ))}
                <tr className="font-bold">
                  <td className={tdc}>סה״כ</td>
                  <td className={tdc}>100%</td>
                  <td className={tdc} />
                  <td className={tdc}><V v={c.totals.amount} /></td>
                  <td className={tdc}><V v={c.totals.fromEquity} /></td>
                  <td className={tdc}><V v={c.totals.fromMortgage} /></td>
                  <td className={tdc}><V v={c.totals.indexation} /></td>
                  <td className={tdc}><V v={c.totals.withIndexation} /></td>
                </tr>
              </tbody>
            </table>
            <p className="mt-2 text-[12px] text-ink-2">
              מדד תשומות שנתי משוער {state.schedule?.indexRatePercent || "—"}%, מסירה בעוד {state.schedule?.monthsToDelivery || "—"} חודשים. 20% הראשונים לא צמודים, היתר צמוד ב-50%. ההצמדה היא הערכה, מתווספת למחיר ואינה כלולה במשכנתה. המועדים להמחשה בלבד; התנאים נקבעים בחוזה.
            </p>
            {derived.cashflow.points.length > 0 && derived.cashflow.deliveryMonth !== null && (
              <div className="avoid-break mt-5" data-testid="report-cashflow">
                <h3 className="mb-1 text-[15px] font-extrabold text-brand-deep">תשלום חודשי בתקופת הבנייה: {derived.cashflow.hasRent ? "שכירות + משכנתה" : "משכנתה"}</h3>
                <dl className="grid gap-x-10 sm:grid-cols-2 print:grid-cols-2">
                  <KV label="שכר דירה היום" v={maybe(state.schedule?.currentRent)} />
                  <KV label="משכנתה בלוח התשלומים" v={derived.mortgageForSchedule} />
                  <KV label="שיא חודשי לפני המסירה" v={derived.cashflow.summary.peakBeforeDelivery} />
                  <KV label="החזר חודשי אחרי המסירה" v={derived.cashflow.summary.paymentAfterDelivery} />
                </dl>
                <div className="mt-3">
                  <CashflowChart points={derived.cashflow.points} deliveryMonth={derived.cashflow.deliveryMonth} show="both" interactive={false} width={720} height={260} />
                </div>
                <h4 className="mb-1 mt-3 text-[13.5px] font-extrabold text-brand-deep">לוח התשלומים בתקופת הבנייה</h4>
                <CashflowPeriodsTable cf={derived.cashflow} show="both" thClass={thc} tdClass={tdc} tableClass="rpt-table" />
                <p className="mt-1 text-[12px] text-ink-2">
                  {derived.cashflow.hasRent && derived.cashflow.summary.overlapMonths ? `${derived.cashflow.summary.overlapMonths} חודשים עם שכירות ומשכנתה יחד. ` : ""}
                  {state.schedule?.repayment === "interest" ? "ריבית בלבד עד המסירה, ואחריה החזר מלא." : "החזר מלא מכל משיכה מהחודש שאחריה."} ריבית {f.ratePercent || "—"}% ל-{f.years || "—"} שנה, להמחשה.
                </p>
              </div>
            )}
          </section>
        )}

        {/* 06 Rental */}
        {show.rental && hasRental && (
          <section className="avoid-break">
            <H n={next()}>תשואה ותזרים</H>
            <table className="rpt-table w-full border-collapse">
              <thead>
                <tr>
                  <th className={thc}>סוג דירה</th>
                  <th className={thc}>שכר דירה</th>
                  <th className={thc}>תשואה ברוטו</th>
                  <th className={thc}>תשואה נטו</th>
                  <th className={thc}>תזרים חודשי</th>
                  <th className={thc}>תזרים שנתי</th>
                  <th className={thc}>שכר דירה לאיזון</th>
                </tr>
              </thead>
              <tbody>
                {derived.apartments.filter((a) => a.rental).map((a) => (
                  <tr key={a.apt.id}>
                    <td className={`${tdc} font-bold`}>{a.title}</td>
                    <td className={tdc}><V v={maybe(a.apt.monthlyRent)} /></td>
                    <td className={tdc}><V v={a.rental!.grossYield} kind="pct" /></td>
                    <td className={tdc}><V v={a.rental!.netYieldBeforeFinancing} kind="pct" /></td>
                    <td className={tdc}><V v={a.rental!.monthlyCashFlow} /></td>
                    <td className={tdc}><V v={a.rental!.annualCashFlow} /></td>
                    <td className={tdc}><V v={a.rental!.breakEvenMonthlyRent} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[12px] text-ink-2">התזרים מתחיל אחרי המסירה. שכר הדירה הוזן על ידי המשתמש ולא נבדק. לא נכללת עליית ערך עתידית.</p>
          </section>
        )}

        {/* Checklist & tips */}
        {show.checklist && (
        <section className="print-break avoid-break" data-testid="report-checklist">
          <H n={next()}>מתכוננים ליום הבחירה</H>
          <div className="grid gap-6 sm:grid-cols-2 print:grid-cols-2">
            <div>
              <p className="whitespace-pre-line text-[13px] font-semibold">{SELECTION_DAY_INTRO}</p>
              <ul className="mt-2 flex flex-col gap-1.5 text-[13px]">
                {SELECTION_DAY_CHECKLIST.map((c) => (
                  <li key={c} className="flex gap-2"><span aria-hidden className="mt-0.5 inline-block size-3.5 shrink-0 rounded-[2px] border-2 border-brand" />{c}</li>
                ))}
              </ul>
            </div>
            <div>
              {GUIDE.filter((g) => g.id === "selection-day" || g.id === "mistakes").map((g) => (
                <div key={g.id} className="mb-3">
                  <h3 className="text-[14px] font-extrabold text-brand-deep">{g.title}</h3>
                  <ul className="mt-1 list-disc ps-4 text-[12.5px] leading-relaxed">
                    {g.points.slice(0, 4).map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Advisor */}
        <section className="avoid-break mt-8 flex items-center gap-5 rounded-[12px] bg-brand-deep p-5 text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSET.portrait} alt="" className="h-24 w-20 shrink-0 rounded-[8px] bg-white object-cover object-top" />
          <div>
            <p className="text-[18px] font-black">{ADVISOR.name} · {ADVISOR.title}</p>
            <p className="mt-1 text-[13px] text-white/85">רוצים להגיע ליום הבחירה עם תוכנית מימון ורשימת דירות מסודרת?</p>
            <p className="mt-1 text-[13px] font-semibold">לתיאום פגישת ייעוץ: {ADVISOR.phoneDisplay}</p>
          </div>
        </section>

        {/* 14 Assumptions */}
        <section className="avoid-break">
          <H n={next()}>הנחות ומקורות</H>
          <ul className="list-disc ps-4 text-[12px] leading-relaxed text-ink-2">
            {unverified.map((u) => <li key={u}>{u}</li>)}
            <li>תאריך הפקה: {dateText}. גרסת מנוע החישוב: {derived.engineVersion}. כלל תמחור: {derived.ruleId} ({derived.ruleVersion}).</li>
            <li>המחשבון הוא כלי עזר להערכה ואינו ייעוץ פיננסי, משפטי או אישור למימון. יש לבדוק את פרטי ההגרלה באתר הרשמי ואת תנאי המימון מול הבנק.</li>
          </ul>
        </section>
      </div>
      <GeometricBand />
    </article>
  );
}
