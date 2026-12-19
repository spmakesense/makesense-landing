"use client";

import { ArrowLeft, ArrowRight, Check, ListChecks } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ACQUISITION_CATEGORIES, HOUSING_PROGRAMS, maybe, netToGross, percentToFraction, type AcquisitionKey, type HousingProgramId } from "@/engine";
import { fmtILS } from "@/lib/format";
import { DEFAULT_AREA_ROOMS, defaultAreaFor, type DefaultAreaRooms, type ProjectForm } from "@/lib/calculator/state";
import { useCalculator } from "@/lib/calculator/store";
import { Button, ChoiceCards, Collapsible, Field, Note, NumInput, RangeField, V } from "../ui";
import { ExpenseList } from "./ExpenseList";
import { IncomeCapacityPanel } from "./IncomeCapacityPanel";
import { ReportPicker } from "./ReportPicker";
import { goToSection } from "./SectionLink";
import { issueFor, useDerived } from "./useDerived";

/**
 * Part 1 as a questionnaire: one question on screen, answered with a tap where possible.
 * A tap on a choice moves to the next question; questions with numbers have a "next" button.
 * Every answer writes to the same store as the full form, and every number comes from the engine.
 */

type Step = {
  id: string;
  title: string;
  help?: string;
  /** Choice questions move on by themselves after a tap. */
  auto?: boolean;
  optional?: boolean;
  show?: boolean;
  body: ReactNode;
};

const YEARS = ["15", "20", "25", "30"] as const;
const RATES = ["4", "4.5", "5", "5.5"] as const;
const MONTHS = ["24", "30", "36", "42", "48"] as const;

export function SetupWizard() {
  const s = useCalculator();
  const derived = useDerived();
  const step = s.wizardStep;
  const setStep = s.setWizardStep;
  const head = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  // Yes/no answers whose "yes" has no amount yet.
  const [paysRent, setPaysRent] = useState<boolean | null>(s.schedule.currentRent.trim() ? true : null);
  const [rentsOut, setRentsOut] = useState<boolean | null>(s.apartments.some((a) => a.monthlyRent.trim()) ? true : null);

  const p = s.project;
  const usePt3 = p.pricingMethod === "price_target_3_reference";
  const firstIssues = derived.apartments[0]?.price?.issues;
  const vat = percentToFraction(p.vatPercent);
  const grossOf = (net: string) => {
    const n = maybe(net);
    return n && vat && !vat.isNegative() && vat.lt(1) ? netToGross(n, vat) : null;
  };
  const roomsOn = (r: string) => s.apartments.some((a) => a.rooms.trim() === r);
  const proj = (k: keyof ProjectForm) => (v: string) => s.setProject(k, v as never);

  const all: Step[] = [
    {
      id: "program",
      title: "באיזו תוכנית זכיתם?",
      auto: true,
      body: (
        <ChoiceCards<HousingProgramId>
          name="wz-program"
          legend="סוג התוכנית"
          value={p.program}
          options={HOUSING_PROGRAMS.map((x) => ({ value: x.id, label: x.label }))}
          onChoose={(v) => choose(() => s.setProject("program", v))}
        />
      ),
    },
    {
      id: "pricing",
      title: "איך נדע את מחיר הדירה?",
      help: "אפשר לחשב לפי המחיר למ״ר שבאתר ההגרלה, או להזין מחיר רשמי שקיבלתם.",
      auto: true,
      body: (
        <ChoiceCards<ProjectForm["pricingMethod"]>
          name="wz-pricing"
          legend="שיטת התמחור"
          value={p.pricingMethod}
          columns={1}
          options={[
            { value: "price_target_3_reference", label: "לפי המחיר למ״ר באתר ההגרלה", sub: "חישוב לפי מחיר מטרה 3.0 (נוסחת ייחוס)" },
            { value: "official_only", label: "יש לי מחיר רשמי לכל דירה", sub: "מטופס ג׳4 או מהיזם" },
          ]}
          onChoose={(v) => choose(() => s.setProject("pricingMethod", v))}
        />
      ),
    },
    {
      id: "sqm",
      title: "מה המחיר למ״ר באתר ההגרלה?",
      help: "שני המחירים מופיעים בדף ההגרלה, ללא מע״מ.",
      show: usePt3,
      body: (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="מחיר בסיס למ״ר ללא מע״מ" htmlFor="wz-base" hint={<>כולל מע״מ: <V v={grossOf(p.basePriceNet)} /></>} error={issueFor(firstIssues, "basePricePerSqm")}>
            {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} unit="₪" value={p.basePriceNet} onChange={proj("basePriceNet")} />}
          </Field>
          <Field label="מחיר עדכני למ״ר ללא מע״מ" htmlFor="wz-updated" hint={<>כולל מע״מ: <V v={grossOf(p.updatedPriceNet)} /></>} error={issueFor(firstIssues, "updatedPricePerSqm")}>
            {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} unit="₪" value={p.updatedPriceNet} onChange={proj("updatedPriceNet")} />}
          </Field>
          <Collapsible className="sm:col-span-2" title="מע״מ, הנחה ותקרת הנחה" meta={`${p.vatPercent || "—"}% · ${p.discountPercent || "—"}% · ${fmtILS(maybe(p.discountCap))}`}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="שיעור מע״מ" htmlFor="wz-vat">
                {({ id }) => <NumInput id={id} unit="%" value={p.vatPercent} onChange={proj("vatPercent")} />}
              </Field>
              <Field label="אחוז הנחה" htmlFor="wz-disc">
                {({ id }) => <NumInput id={id} unit="%" value={p.discountPercent} onChange={proj("discountPercent")} />}
              </Field>
              <Field label="תקרת הנחה" htmlFor="wz-cap">
                {({ id }) => <NumInput id={id} unit="₪" value={p.discountCap} onChange={proj("discountCap")} />}
              </Field>
            </div>
          </Collapsible>
        </div>
      ),
    },
    {
      id: "rooms",
      title: "אילו דירות מעניינות אתכם?",
      help: "אפשר לסמן כמה. נשווה ביניהן בדוח.",
      body: (
        <fieldset>
          <legend className="sr-only">מספר חדרים</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DEFAULT_AREA_ROOMS.map((r) => {
              const on = roomsOn(r);
              return (
                <label
                  key={r}
                  className={`flex min-h-20 cursor-pointer flex-col items-center justify-center rounded-[18px] border-2 text-center transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-turquoise ${
                    on ? "border-brand bg-brand text-white shadow-raised" : "border-line bg-surface text-ink hover:border-brand"
                  }`}
                >
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => s.toggleRooms(r)} />
                  <span className="text-[30px] font-black leading-none">{r}</span>
                  <span className="text-[14px] font-semibold">חדרים</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ),
    },
    {
      id: "areas",
      title: usePt3 ? "מה השטח של כל דירה?" : "מה המחיר הרשמי של כל דירה?",
      help: usePt3 ? "השטח העיקרי במ״ר, מתוך תוכנית הדירה או אתר ההגרלה." : "המחיר כולל מע״מ, כפי שמופיע בטופס ג׳4 או אצל היזם.",
      body: (
        <div className="grid gap-4 sm:grid-cols-2">
          {s.apartments.length === 0 && <Note tone="warning">לא נבחרו דירות. חזרו שאלה אחת אחורה וסמנו לפחות סוג אחד.</Note>}
          {s.apartments.map((a, i) => {
            const r = a.rooms.trim();
            const shared = (DEFAULT_AREA_ROOMS as readonly string[]).includes(r);
            const title = derived.apartments[i]?.title ?? a.label;
            return usePt3 ? (
              <Field key={a.id} label={`שטח עיקרי · ${title}`} htmlFor={`wz-area-${a.id}`} info={false}>
                {({ id }) => (
                  <NumInput
                    id={id}
                    unit="מ״ר"
                    value={a.mainArea.trim() ? a.mainArea : shared ? defaultAreaFor(s.defaults, r) : ""}
                    onChange={(v) => (shared && !a.mainArea.trim() ? s.setDefault(`area${r as DefaultAreaRooms}`, v) : s.setApartment(a.id, "mainArea", v))}
                  />
                )}
              </Field>
            ) : (
              <Field key={a.id} label={`מחיר רשמי · ${title}`} htmlFor={`wz-official-${a.id}`} info={false}>
                {({ id }) => <NumInput id={id} unit="₪" value={a.officialPrice} onChange={(v) => s.setApartment(a.id, "officialPrice", v)} />}
              </Field>
            );
          })}
          {usePt3 && (
            <Collapsible className="sm:col-span-2" title="מרפסת ומחסן (לכל הדירות)" meta={`${s.defaults.balconyArea || "—"} מ״ר · ${s.defaults.storageArea || "—"} מ״ר`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="שטח מרפסת" htmlFor="wz-balcony">
                  {({ id }) => <NumInput id={id} unit="מ״ר" value={s.defaults.balconyArea} onChange={(v) => s.setDefault("balconyArea", v)} />}
                </Field>
                <Field label="שטח מחסן" htmlFor="wz-storage">
                  {({ id }) => <NumInput id={id} unit="מ״ר" value={s.defaults.storageArea} onChange={(v) => s.setDefault("storageArea", v)} />}
                </Field>
              </div>
            </Collapsible>
          )}
        </div>
      ),
    },
    {
      id: "equity",
      title: "כמה הון עצמי יש לכם היום?",
      help: "כסף נזיל שזמין לרכישה: חסכונות, פיקדונות, עזרה מהמשפחה.",
      body: (
        <div className="flex flex-col gap-6">
          <RangeField id="wz-equity" label="הון עצמי זמין כעת" value={s.finance.availableEquity} onChange={(v) => s.setFinance("availableEquity", v)} max={2000000} step={10000} />
          <RangeField id="wz-reserve" label="כרית ביטחון" value={s.finance.financialReserve} onChange={(v) => s.setFinance("financialReserve", v)} max={300000} step={5000} hint="סכום שלא נוגעים בו. הוא לא נכנס לרכישה." />
        </div>
      ),
    },
    {
      id: "income",
      title: "מה ההכנסות וההתחייבויות שלכם?",
      help: "מזיזים את הפסים בקפיצות של 500 ₪. מתחת רואים מיד את המשכנתה המרבית ואת ההכנסה שנדרשת.",
      body: <IncomeCapacityPanel idPrefix="wz-cap" />,
    },
    {
      id: "years",
      title: "לכמה שנים תיקחו את המשכנתה?",
      help: "תקופה ארוכה יותר = החזר חודשי נמוך יותר, ויותר ריבית בסך הכול.",
      auto: true,
      body: (
        <ChoiceCards
          name="wz-years"
          legend="תקופת המשכנתה"
          value={s.finance.years}
          columns={4}
          options={YEARS.map((y) => ({ value: y, label: `${y} שנה` }))}
          onChoose={(v) => choose(() => s.setFinance("years", v))}
        />
      ),
    },
    {
      id: "rate",
      title: "באיזו ריבית לחשב?",
      help: "ריבית ממוצעת להמחשה. היא לא הצעת בנק.",
      auto: true,
      body: (
        <div className="flex flex-col gap-4">
          <ChoiceCards
            name="wz-rate"
            legend="ריבית שנתית"
            value={(RATES as readonly string[]).includes(s.finance.ratePercent) ? s.finance.ratePercent : null}
            columns={4}
            options={RATES.map((r) => ({ value: r, label: `${r}%` }))}
            onChoose={(v) => choose(() => s.setFinance("ratePercent", v))}
          />
          <Field label="ריבית שנתית" htmlFor="wz-rate-other" hint="או הקלידו ריבית אחרת">
            {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} unit="%" value={s.finance.ratePercent} onChange={(v) => s.setFinance("ratePercent", v)} />}
          </Field>
        </div>
      ),
    },
    {
      id: "costs",
      title: "כמה יעלו הוצאות הרכישה?",
      help: "עורך דין, שמאי, עמלות. מה שלא ידוע אפשר להשאיר ריק.",
      optional: true,
      body: (
        <>
          <ExpenseList
            items={ACQUISITION_CATEGORIES.map((c) => ({ key: c.key, label: c.label, hint: c.hint, value: s.acquisition[c.key] }))}
            onChange={(k, v) => s.setAcquisition(k as AcquisitionKey, v)}
          />
          <p className="mt-2 flex items-center justify-between gap-3 rounded-full bg-cyan-light px-5 py-3 font-bold text-brand-deep" role="status">
            סה״כ הוצאות רכישה
            <span className="tabular text-[20px] font-black"><V v={derived.acquisition.total} /></span>
          </p>
        </>
      ),
    },
    {
      id: "rent-now",
      title: "אתם משלמים היום שכירות?",
      help: "עד המסירה אולי תשלמו גם שכירות וגם משכנתה. נראה את זה בגרף.",
      body: (
        <div className="flex flex-col gap-5">
          <ChoiceCards
            name="wz-paysrent"
            legend="משלמים שכירות"
            value={paysRent === null ? null : paysRent ? "yes" : "no"}
            options={[
              { value: "yes", label: "כן" },
              { value: "no", label: "לא" },
            ]}
            onChoose={(v) => {
              setPaysRent(v === "yes");
              if (v === "no") choose(() => s.setSchedule("currentRent", ""));
            }}
          />
          {paysRent && (
            <RangeField id="wz-rent" label="שכר דירה חודשי היום" value={s.schedule.currentRent} onChange={(v) => s.setSchedule("currentRent", v)} max={15000} step={500} />
          )}
        </div>
      ),
    },
    {
      id: "delivery",
      title: "בעוד כמה זמן צפויה המסירה?",
      help: "לפי לוח הזמנים של היזם, מיום החתימה.",
      auto: true,
      body: (
        <ChoiceCards
          name="wz-months"
          legend="חודשים עד המסירה"
          value={(MONTHS as readonly string[]).includes(s.schedule.monthsToDelivery) ? s.schedule.monthsToDelivery : null}
          columns={3}
          options={MONTHS.map((m) => ({ value: m, label: `${m} חודשים`, sub: `כ-${Number(m) / 12} שנים` }))}
          onChoose={(v) => choose(() => s.setSchedule("monthsToDelivery", v))}
        />
      ),
    },
    {
      id: "rent-out",
      title: "מתכננים להשכיר את הדירה?",
      help: "אם כן, נחשב תשואה ותזרים חודשי.",
      body: (
        <div className="flex flex-col gap-5">
          <ChoiceCards
            name="wz-rentout"
            legend="השכרת הדירה"
            value={rentsOut === null ? null : rentsOut ? "yes" : "no"}
            options={[
              { value: "yes", label: "כן, להשקעה" },
              { value: "no", label: "לא, נגור בה" },
            ]}
            onChoose={(v) => {
              setRentsOut(v === "yes");
              if (v === "no") choose(() => s.apartments.forEach((a) => s.setApartment(a.id, "monthlyRent", "")));
            }}
          />
          {rentsOut && (
            <div className="grid gap-4 sm:grid-cols-2">
              {s.apartments.map((a, i) => (
                <Field key={a.id} label={`שכר דירה צפוי · ${derived.apartments[i]?.title ?? a.label}`} htmlFor={`wz-rent-${a.id}`} info={false}>
                  {({ id }) => <NumInput id={id} unit="₪" value={a.monthlyRent} onChange={(v) => s.setApartment(a.id, "monthlyRent", v)} />}
                </Field>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "report",
      title: "מה ייכנס לדוח?",
      help: "אפשר לשנות גם אחר כך.",
      body: <ReportPicker compact />,
    },
  ];
  const steps = all.filter((x) => x.show !== false);
  const i = Math.min(step, steps.length - 1);
  const cur = steps[i]!;
  const last = i === steps.length - 1;

  function next() {
    if (last) goToSection("results");
    else setStep(i + 1);
  }
  // A tap on a choice saves it and moves on after a short beat, so the choice is seen.
  function choose(apply: () => void) {
    apply();
    window.setTimeout(() => {
      const st = useCalculator.getState();
      if (st.wizardStep === i) st.setWizardStep(i + 1);
    }, 260);
  }

  // Each new question takes the focus, for keyboard and screen-reader users.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    head.current?.focus({ preventScroll: true });
    const sec = head.current?.closest("section");
    if (sec && sec.getBoundingClientRect().top < 0) sec.scrollIntoView({ block: "start" });
  }, [i]);

  const pct = Math.round(((i + 1) / steps.length) * 100);

  return (
    <section id="wizard" aria-labelledby="wz-title" className="scroll-mt-28 py-8 md:py-12" data-testid="wizard">
      <div className="mx-auto max-w-[760px] px-4 md:px-8">
        <div className="flex items-center justify-between gap-3 text-[14px] font-semibold text-ink-2">
          <span data-testid="wizard-progress">
            שאלה {i + 1} מתוך {steps.length}
          </span>
          <button type="button" onClick={() => s.setSetupView("form")} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-brand hover:bg-cyan-light">
            <ListChecks aria-hidden className="size-4" />
            כל השדות בטופס אחד
          </button>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-cyan-light" aria-hidden>
          <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>

        <div className="ui-panel mt-6 rounded-[28px] border border-line/80 bg-surface p-5 shadow-soft md:p-8">
          {cur.optional && <p className="eyebrow text-[13px] font-semibold text-ink-2">שאלה לא חובה</p>}
          <h2 id="wz-title" ref={head} tabIndex={-1} className="mt-1 text-[26px] font-black leading-tight text-brand-deep outline-none md:text-[34px]">
            {cur.title}
          </h2>
          {cur.help && <p className="mt-2 text-[16px] text-ink-2">{cur.help}</p>}
          <div className="mt-6" data-step={cur.id}>
            {cur.body}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <Button variant="ghost" onClick={() => setStep(Math.max(i - 1, 0))} disabled={i === 0} className="!px-4">
              <ArrowRight aria-hidden className="size-5" />
              הקודם
            </Button>
            <Button onClick={next} className="min-h-12 px-7 text-[17px]">
              {last ? (
                <>
                  <Check aria-hidden className="size-5" />
                  לצפייה בנתוני הדוח
                </>
              ) : (
                <>
                  {cur.optional ? "המשך (אפשר לדלג)" : cur.auto ? "המשך" : "הבא"}
                  <ArrowLeft aria-hidden className="size-5" />
                </>
              )}
            </Button>
          </div>
        </div>

      </div>
    </section>
  );
}
