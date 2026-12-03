"use client";

import { Plus, Trash2 } from "lucide-react";
import type { VatStatus } from "@/engine";
import type { ApartmentTypeForm } from "@/lib/calculator/state";
import { useCalculator } from "@/lib/calculator/store";
import { Button, Chapter, Field, Note, NumInput, Select, TextInput } from "../ui";
import { issueFor, useDerived } from "./useDerived";

const VAT_OPTIONS: { value: VatStatus; label: string }[] = [
  { value: "includes", label: "כולל מע״מ" },
  { value: "excludes", label: "לא כולל מע״מ" },
  { value: "unknown", label: "לא ידוע" },
];

export function ApartmentsSection() {
  const apartments = useCalculator((s) => s.apartments);
  const setApt = useCalculator((s) => s.setApartment);
  const add = useCalculator((s) => s.addApartment);
  const remove = useCalculator((s) => s.removeApartment);
  const usePt3 = useCalculator((s) => s.project.pricingMethod === "price_target_3_reference");
  const derived = useDerived();

  return (
    <Chapter
      id="apartments"
      number="02"
      title="סוגי הדירות בפרויקט"
      intro="לכל סוג דירה יש נתונים משלו. מעדכנים את השטחים לפי תוכניות הפרויקט. אם המחיר הרשמי ידוע (למשל מטופס ג׳4), מזינים אותו והוא יחליף את המחיר המחושב."
    >
      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {apartments.map((a, i) => {
          const d = derived.apartments[i];
          const issues = d?.price?.issues;
          const title = d?.title ?? `סוג דירה ${i + 1}`;
          const num = (k: keyof ApartmentTypeForm, label: string, unit?: string, opts: { integer?: boolean; hint?: string } = {}) => (
            <Field label={label} hint={opts.hint} error={issueFor(issues, k)}>
              {({ id, describedBy }) => (
                <NumInput
                  id={id}
                  describedBy={describedBy}
                  unit={unit}
                  integer={opts.integer}
                  value={a[k] as string}
                  invalid={!!issueFor(issues, k)}
                  onChange={(v) => setApt(a.id, k, v)}
                />
              )}
            </Field>
          );
          return (
            <li key={a.id} className="rounded-[12px] border border-line bg-surface shadow-soft">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
                <h3 className="text-[19px] font-extrabold text-brand-deep">{title}</h3>
                <button
                  type="button"
                  onClick={() => remove(a.id)}
                  disabled={apartments.length <= 1}
                  className="inline-flex size-11 items-center justify-center rounded-[8px] text-ink-2 transition-colors duration-150 hover:bg-negative-bg hover:text-negative disabled:opacity-30 disabled:hover:bg-transparent"
                  aria-label={`הסרת ${title}`}
                >
                  <Trash2 aria-hidden className="size-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4 p-5">
                <Field label="שם הסוג" className="col-span-2">
                  {({ id }) => <TextInput id={id} value={a.label} placeholder="לדוגמה: 4 חדרים עם גינה" onChange={(v) => setApt(a.id, "label", v)} />}
                </Field>
                {num("rooms", "חדרים", undefined)}
                {num("mainArea", "שטח עיקרי", "מ״ר")}
                {num("balconyArea", "מרפסת", "מ״ר")}
                {num("gardenArea", "גינה", "מ״ר")}
                {num("storageArea", "מחסן", "מ״ר")}
                {num("parkingCount", "חניות", undefined, { integer: true })}
                <div className="col-span-2 mt-1 border-t border-line pt-4 text-[14px] font-bold text-ink-2">מחירים ושכירות (אם ידוע)</div>
                {num("officialPrice", "מחיר רכישה רשמי", "₪")}
                <Field label="מע״מ במחיר הרשמי">
                  {({ id }) => (
                    <Select<VatStatus> id={id} value={a.officialPriceVat} onChange={(v) => setApt(a.id, "officialPriceVat", v)} options={VAT_OPTIONS} />
                  )}
                </Field>
                {num("marketValue", "שווי שוק משוער", "₪")}
                {num("monthlyRent", "שכר דירה חודשי צפוי", "₪")}
                {d?.officialIssues[0] && (
                  <Note tone="warning" className="col-span-2">
                    {d.officialIssues[0].message}
                  </Note>
                )}
                {!usePt3 && !a.officialPrice && (
                  <Note tone="info" className="col-span-2">
                    יש להזין מחיר רשמי כדי לחשב משכנתה ותזרים לסוג דירה זה.
                  </Note>
                )}
              </div>
            </li>
          );
        })}
        <li className="flex min-h-40 items-center justify-center rounded-[12px] border-2 border-dashed border-line">
          <Button variant="ghost" onClick={add}>
            <Plus aria-hidden className="size-5" />
            הוספת סוג דירה
          </Button>
        </li>
      </ul>
    </Chapter>
  );
}
