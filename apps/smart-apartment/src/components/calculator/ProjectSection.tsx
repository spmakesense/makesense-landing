"use client";

import { maybe, netToGross, percentToFraction } from "@/engine";
import { useCalculator } from "@/lib/calculator/store";
import { Chapter, Checkbox, Collapsible, Field, Note, NumInput, Panel, TextInput, V, Button } from "../ui";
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

  return (
    <Chapter
      id="project"
      number="01"
      title="נתוני ההגרלה והפרויקט"
      intro="מזינים את המחיר למ״ר מאתר ההגרלה. שאר הפרטים רשות, והם רק עוזרים לסדר את הדוח."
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

      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel title="מחירים למ״ר">
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 md:gap-x-5">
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
                      כולל מע״מ: <V v={grossOf(p.updatedPriceNet)} />
                    </>
                  }
                  error={issueFor(firstIssues, "updatedPricePerSqm")}
                >
                  {({ id, describedBy }) => (
                    <NumInput id={id} describedBy={describedBy} unit="₪" value={p.updatedPriceNet} onChange={(v) => set("updatedPriceNet", v)} invalid={!!issueFor(firstIssues, "updatedPricePerSqm")} />
                  )}
                </Field>
                <Field label="שיעור מע״מ" hint="יש לוודא את השיעור במכרז." error={issueFor(firstIssues, "vatRate")}>
                  {({ id, describedBy }) => (
                    <NumInput id={id} describedBy={describedBy} unit="%" value={p.vatPercent} onChange={(v) => set("vatPercent", v)} invalid={!!issueFor(firstIssues, "vatRate")} />
                  )}
                </Field>
                <Field label="אחוז הנחה" hint="לפי תנאי המכרז." error={issueFor(firstIssues, "discountRate")}>
                  {({ id, describedBy }) => (
                    <NumInput id={id} describedBy={describedBy} unit="%" value={p.discountPercent} onChange={(v) => set("discountPercent", v)} invalid={!!issueFor(firstIssues, "discountRate")} />
                  )}
                </Field>
                <Field label="תקרת הנחה" className="col-span-2 sm:col-span-1" hint="כולל מע״מ, לפי תנאי המכרז." error={issueFor(firstIssues, "discountCap")}>
                  {({ id, describedBy }) => (
                    <NumInput id={id} describedBy={describedBy} unit="₪" value={p.discountCap} onChange={(v) => set("discountCap", v)} invalid={!!issueFor(firstIssues, "discountCap")} />
                  )}
                </Field>
          </div>
        </Panel>

        <div className="flex flex-col gap-4 md:gap-6">
          <Collapsible title="מענק" meta={maybe(p.grantAmount)?.gt(0) ? (p.grantVerified ? "מקוזז מהמשכנתה" : "לא אומת") : "אם יש"}>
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
          </Collapsible>

          <Collapsible title="פרטי ההגרלה" meta="לא חובה לחישוב">
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              {(
                [
                  ["lotteryNumber", "מספר הגרלה", true],
                  ["city", "יישוב", false],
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
          </Collapsible>
        </div>
      </div>
    </Chapter>
  );
}
