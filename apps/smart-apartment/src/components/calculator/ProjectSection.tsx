"use client";

import { HOUSING_PROGRAMS, maybe, netToGross, percentToFraction, type HousingProgramId } from "@/engine";
import { useCalculator } from "@/lib/calculator/store";
import { Chapter, Checkbox, Field, Note, NumInput, Panel, Select, TextInput, V, Button } from "../ui";
import { issueFor, useDerived } from "./useDerived";

export function ProjectSection() {
  const p = useCalculator((s) => s.project);
  const set = useCalculator((s) => s.setProject);
  const isExample = useCalculator((s) => s.isExample);
  const loadExample = useCalculator((s) => s.loadExample);
  const clearAll = useCalculator((s) => s.clearAll);
  const derived = useDerived();
  const firstIssues = derived.apartments[0]?.price?.issues;

  const vat = percentToFraction(p.vatPercent);
  const grossOf = (net: string) => {
    const n = maybe(net);
    return n && vat && !vat.isNegative() && vat.lt(1) ? netToGross(n, vat) : null;
  };
  const usePt3 = p.pricingMethod === "price_target_3_reference";

  return (
    <Chapter
      id="project"
      number="01"
      title="נתוני ההגרלה והפרויקט"
      intro="מזינים את הנתונים שמופיעים באתר ההגרלה ובמסמכי הפרויקט. רק המחירים למ״ר נדרשים לחישוב. שאר הפרטים עוזרים לסדר את הדוח."
    >
      {isExample ? (
        <Note tone="warning" title="מוצגים כרגע נתוני דוגמה סינתטיים" className="mb-6">
          <p>המספרים בטופס מיועדים להדגמה בלבד ואינם שייכים להגרלה אמיתית. החליפו אותם בנתוני ההגרלה שלכם.</p>
          <div className="mt-3">
            <Button variant="secondary" onClick={clearAll} className="!min-h-10 text-[15px]">
              ניקוי הטופס
            </Button>
          </div>
        </Note>
      ) : (
        <div className="mb-6 flex flex-wrap items-center gap-3 text-[15px] text-ink-2">
          <span>רוצים לראות איך זה עובד?</span>
          <Button variant="ghost" onClick={loadExample} className="!min-h-10 !px-3 text-[15px]">
            טעינת נתוני דוגמה
          </Button>
          <Button variant="ghost" onClick={clearAll} className="!min-h-10 !px-3 text-[15px]">
            ניקוי הטופס
          </Button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel title="מחירים ושיטת התמחור">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="סוג התוכנית">
              {({ id }) => (
                <Select<HousingProgramId>
                  id={id}
                  value={p.program}
                  onChange={(v) => set("program", v)}
                  options={HOUSING_PROGRAMS.map((x) => ({ value: x.id, label: x.label }))}
                />
              )}
            </Field>
            <Field label="שיטת התמחור" hint={usePt3 ? "נוסחת ייחוס שטרם אומתה מול מסמכי המכרז." : "מזינים את המחיר הרשמי של כל סוג דירה בפרק הבא."}>
              {({ id, describedBy }) => (
                <Select
                  id={id}
                  describedBy={describedBy}
                  value={p.pricingMethod}
                  onChange={(v) => set("pricingMethod", v)}
                  options={[
                    { value: "price_target_3_reference", label: "חישוב לפי מחיר מטרה 3.0 (ייחוס)" },
                    { value: "official_only", label: "מחיר רשמי בלבד" },
                  ]}
                />
              )}
            </Field>

            {usePt3 && (
              <>
                <Field
                  label="מחיר בסיס למ״ר ללא מע״מ"
                  hint={
                    <>
                      כולל מע״מ: <V v={grossOf(p.basePriceNet)} />
                    </>
                  }
                  error={issueFor(firstIssues, "basePricePerSqm")}
                >
                  {({ id, describedBy }) => (
                    <NumInput id={id} describedBy={describedBy} unit="₪" value={p.basePriceNet} onChange={(v) => set("basePriceNet", v)} invalid={!!issueFor(firstIssues, "basePricePerSqm")} />
                  )}
                </Field>
                <Field
                  label="מחיר עדכני למ״ר ללא מע״מ"
                  hint={
                    <>
                      כולל מע״מ: <V v={grossOf(p.updatedPriceNet)} /> · מחיר ייחוס, לא שמאות
                    </>
                  }
                  error={issueFor(firstIssues, "updatedPricePerSqm")}
                >
                  {({ id, describedBy }) => (
                    <NumInput id={id} describedBy={describedBy} unit="₪" value={p.updatedPriceNet} onChange={(v) => set("updatedPriceNet", v)} invalid={!!issueFor(firstIssues, "updatedPricePerSqm")} />
                  )}
                </Field>
                <Field label="שיעור מע״מ" hint="ברירת מחדל זמנית: 18%. יש לוודא את השיעור החל על המכרז." error={issueFor(firstIssues, "vatRate")}>
                  {({ id, describedBy }) => (
                    <NumInput id={id} describedBy={describedBy} unit="%" value={p.vatPercent} onChange={(v) => set("vatPercent", v)} invalid={!!issueFor(firstIssues, "vatRate")} />
                  )}
                </Field>
                <Field label="אחוז הנחה" hint="אפשר להזין כל אחוז לפי תנאי המכרז. ערך ייחוס: 25%." error={issueFor(firstIssues, "discountRate")}>
                  {({ id, describedBy }) => (
                    <NumInput id={id} describedBy={describedBy} unit="%" value={p.discountPercent} onChange={(v) => set("discountPercent", v)} invalid={!!issueFor(firstIssues, "discountRate")} />
                  )}
                </Field>
                <Field label="תקרת הנחה" hint="אפשר להזין כל סכום לפי תנאי המכרז, כולל מע״מ. ערך ייחוס: 500,000 ₪." error={issueFor(firstIssues, "discountCap")}>
                  {({ id, describedBy }) => (
                    <NumInput id={id} describedBy={describedBy} unit="₪" value={p.discountCap} onChange={(v) => set("discountCap", v)} invalid={!!issueFor(firstIssues, "discountCap")} />
                  )}
                </Field>
              </>
            )}
            <Field label="מקור נתוני המחיר" hint="לדוגמה: אתר ההגרלה, טופס ג׳4, מחירון היזם" className={usePt3 ? "" : "sm:col-span-2"}>
              {({ id, describedBy }) => <TextInput id={id} describedBy={describedBy} value={p.priceSource} onChange={(v) => set("priceSource", v)} />}
            </Field>
          </div>
          {derived.programWarning && (
            <Note tone="warning" className="mt-5">
              {derived.programWarning}
            </Note>
          )}
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="מענק">
            <div className="grid gap-4">
              <Field label="סכום המענק" hint="רק מענק שזכאותכם אליו אומתה מקוזז מהמשכנתה.">
                {({ id, describedBy }) => <NumInput id={id} describedBy={describedBy} unit="₪" value={p.grantAmount} onChange={(v) => set("grantAmount", v)} />}
              </Field>
              <Checkbox checked={p.grantVerified} onChange={(v) => set("grantVerified", v)}>
                הזכאות למענק ולמועד קבלתו אומתה
              </Checkbox>
              {maybe(p.grantAmount)?.gt(0) && !p.grantVerified && (
                <Note tone="info">המענק לא קוזז מהמשכנתה כי הזכאות אליו עדיין לא אומתה.</Note>
              )}
            </div>
          </Panel>

          <details className="group rounded-[12px] border border-line bg-surface shadow-soft">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 text-[18px] font-extrabold text-brand-deep md:px-6">
              פרטי ההגרלה והפרויקט
              <span className="text-[14px] font-medium text-ink-2">לא חובה לחישוב</span>
            </summary>
            <div className="grid gap-4 border-t border-line p-5 sm:grid-cols-2 md:p-6">
              {(
                [
                  ["lotteryNumber", "מספר הגרלה", true],
                  ["projectName", "שם הפרויקט", false],
                  ["city", "יישוב", false],
                  ["neighborhood", "שכונה", false],
                  ["developer", "שם היזם", false],
                  ["tenderNumber", "מספר מכרז", false],
                  ["complexNumber", "מספר מתחם", false],
                  ["subsidizedCount", "מספר הדירות בתוכנית", true],
                  ["selectionPosition", "המיקום שלכם בתור הבחירה", true],
                ] as const
              ).map(([k, label, numeric]) => (
                <Field key={k} label={label}>
                  {({ id }) =>
                    numeric ? (
                      <NumInput id={id} integer value={p[k]} onChange={(v) => set(k, v)} />
                    ) : (
                      <TextInput id={id} value={p[k]} onChange={(v) => set(k, v)} />
                    )
                  }
                </Field>
              ))}
            </div>
          </details>
        </div>
      </div>
    </Chapter>
  );
}
