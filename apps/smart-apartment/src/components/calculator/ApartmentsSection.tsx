"use client";

import { useState } from "react";
import { AlertTriangle, ChevronDown, Plus, Trash2 } from "lucide-react";
import type { VatStatus } from "@/engine";
import { DEFAULT_AREA_ROOMS, defaultAreaFor, type ApartmentTypeForm, type DefaultsForm } from "@/lib/calculator/state";
import { useCalculator } from "@/lib/calculator/store";
import { Button, Chapter, Field, Note, NumInput, Select, TextInput } from "../ui";
import { fmtILS } from "@/lib/format";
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
  const defaults = useCalculator((s) => s.defaults);
  const setDefault = useCalculator((s) => s.setDefault);
  const derived = useDerived();
  // Apartment types start as collapsed summary rows. A newly added type opens so it can be filled in.
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const addAndOpen = () => {
    add();
    const last = useCalculator.getState().apartments.at(-1);
    if (last) setOpenIds((prev) => new Set(prev).add(last.id));
  };

  const defNum = (k: keyof DefaultsForm, label: string) => (
    <Field label={label} info={label.startsWith("שטח דירת") ? "השטח העיקרי במ״ר שמשמש כברירת מחדל לכל סוג דירה עם מספר החדרים הזה. אפשר לשנות לכל סוג בנפרד." : undefined}>
      {({ id }) => <NumInput id={id} unit="מ״ר" value={defaults[k]} onChange={(v) => setDefault(k, v)} />}
    </Field>
  );

  return (
    <Chapter
      id="apartments"
      number="02"
      title="סוגי הדירות בפרויקט"
      intro="מזינים את השטחים פעם אחת, והם חלים על כל סוגי הדירות. אפשר לשנות כל סוג בנפרד. יש מחיר רשמי מטופס ג׳4? הוא יחליף את המחיר המחושב."
    >
      <section aria-labelledby="defaults-title" className="mb-6 rounded-[12px] border border-brand/25 bg-cyan-light/50 p-5 md:p-6">
        <h3 id="defaults-title" className="text-[20px] font-extrabold text-brand-deep">שטחים לכל הפרויקט</h3>
        <p className="mt-1 text-[15px] text-ink-2">ממלאים פעם אחת. כל סוג דירה מקבל את הערכים האלה, אלא אם הזנתם לו ערך אחר.</p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {defNum("balconyArea", "מרפסת")}
          {defNum("storageArea", "מחסן")}
          {DEFAULT_AREA_ROOMS.map((r) => (
            <div key={r}>{defNum(`area${r}`, `שטח דירת ${r} חדרים`)}</div>
          ))}
        </div>
      </section>
      <ul className="flex flex-col gap-3">
        {apartments.map((a, i) => {
          const d = derived.apartments[i];
          const issues = d?.price?.issues;
          const title = d?.title ?? `סוג דירה ${i + 1}`;
          const inherited: Partial<Record<keyof ApartmentTypeForm, string>> = {
            mainArea: defaultAreaFor(defaults, a.rooms),
            balconyArea: defaults.balconyArea,
            storageArea: defaults.storageArea,
          };
          const inheritHint = (k: keyof ApartmentTypeForm): string | undefined => {
            if (!(k in inherited)) return undefined;
            const own = (a[k] as string).trim() !== "";
            if (own) return "ערך מותאם. מחקו לחזרה לכללי.";
            return inherited[k] ? "לפי הערך הכללי" : "הזינו כאן או בערך הכללי";
          };
          const num = (k: keyof ApartmentTypeForm, label: string, unit?: string, opts: { integer?: boolean; hint?: string } = {}) => (
            <Field label={label} hint={opts.hint ?? inheritHint(k)} error={issueFor(issues, k)}>
              {({ id, describedBy }) => (
                <NumInput
                  id={id}
                  describedBy={describedBy}
                  unit={unit}
                  integer={opts.integer}
                  placeholder={inherited[k] || undefined}
                  value={a[k] as string}
                  invalid={!!issueFor(issues, k)}
                  onChange={(v) => setApt(a.id, k, v)}
                />
              )}
            </Field>
          );
          const open = openIds.has(a.id);
          const panelId = `apt-panel-${a.id}`;
          return (
            <li key={a.id} className={`rounded-[12px] border bg-surface shadow-soft transition-colors duration-150 ${open ? "border-brand/40" : "border-line"}`}>
              <div className="flex items-center gap-2 pe-2 ps-1">
                <h3 className="flex-1">
                <button
                  type="button"
                  onClick={() => toggle(a.id)}
                  aria-expanded={open}
                  aria-controls={panelId}
                  className="flex min-h-16 w-full flex-wrap items-center gap-x-5 gap-y-1 rounded-[10px] px-4 py-3 text-start transition-colors duration-150 hover:bg-page focus-visible:outline-3 focus-visible:outline-turquoise"
                >
                  <ChevronDown aria-hidden className={`size-5 shrink-0 text-brand transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                  <span className="min-w-[7rem] text-[18px] font-extrabold text-brand-deep">{title}</span>
                  <span className="tabular text-[15px] text-ink-2">
                    {d?.areas.mainArea ? `${d.areas.mainArea} מ״ר` : "שטח חסר"}
                    {Number(a.parkingCount) > 0 ? ` · ${a.parkingCount} חניות` : ""}
                  </span>
                  <span className="ms-auto flex items-center gap-2">
                    {d?.effectivePrice ? (
                      <>
                        <span className="text-[13px] text-ink-2">{d.effectiveKind === "official_g4" ? "מחיר רשמי" : "מחיר מחושב"}</span>
                        <span className="tabular text-[18px] font-black text-ink">{fmtILS(d.effectivePrice)}</span>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-warning">
                        <AlertTriangle aria-hidden className="size-4" />
                        חסרים נתונים
                      </span>
                    )}
                  </span>
                  <span className="sr-only">{open ? "לחצו למזעור" : "לחצו לעריכה"}</span>
                </button>
                </h3>
                <button
                  type="button"
                  onClick={() => remove(a.id)}
                  disabled={apartments.length <= 1}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] text-ink-2 transition-colors duration-150 hover:bg-negative-bg hover:text-negative disabled:opacity-30 disabled:hover:bg-transparent"
                  aria-label={`הסרת ${title}`}
                >
                  <Trash2 aria-hidden className="size-5" />
                </button>
              </div>
              <div id={panelId} hidden={!open} className="border-t border-line">
              <div className="grid grid-cols-2 gap-4 p-5 md:grid-cols-4">
                <Field label="שם הסוג" className="col-span-2 md:col-span-4">
                  {({ id }) => <TextInput id={id} value={a.label} placeholder="לדוגמה: 4 חדרים עם גינה" onChange={(v) => setApt(a.id, "label", v)} />}
                </Field>
                {num("rooms", "חדרים", undefined)}
                {num("mainArea", "שטח עיקרי", "מ״ר")}
                {num("balconyArea", "מרפסת", "מ״ר")}
                {num("gardenArea", "גינה", "מ״ר")}
                {num("storageArea", "מחסן", "מ״ר")}
                {num("parkingCount", "חניות", undefined, { integer: true })}
                <div className="col-span-2 mt-1 border-t border-line pt-4 text-[14px] font-bold text-ink-2 md:col-span-4">מחירים ושכירות (אם ידוע)</div>
                {num("officialPrice", "מחיר רכישה רשמי", "₪")}
                <Field label="מע״מ במחיר הרשמי">
                  {({ id }) => (
                    <Select<VatStatus> id={id} value={a.officialPriceVat} onChange={(v) => setApt(a.id, "officialPriceVat", v)} options={VAT_OPTIONS} />
                  )}
                </Field>
                {num("marketValue", "שווי שוק משוער", "₪")}
                {num("monthlyRent", "שכר דירה חודשי צפוי", "₪")}
                {d?.officialIssues[0] && (
                  <Note tone="warning" className="col-span-2 md:col-span-4">
                    {d.officialIssues[0].message}
                  </Note>
                )}
                {!usePt3 && !a.officialPrice && (
                  <Note tone="info" className="col-span-2 md:col-span-4">
                    יש להזין מחיר רשמי כדי לחשב משכנתה ותזרים לסוג דירה זה.
                  </Note>
                )}
                <div className="col-span-2 flex justify-end md:col-span-4">
                  <Button variant="secondary" onClick={() => toggle(a.id)}>
                    <ChevronDown aria-hidden className="size-5 rotate-180" />
                    סיום ומזעור
                  </Button>
                </div>
              </div>
              </div>
            </li>
          );
        })}
        <li className="flex min-h-16 items-center justify-center rounded-[12px] border-2 border-dashed border-line">
          <Button variant="ghost" onClick={addAndOpen}>
            <Plus aria-hidden className="size-5" />
            הוספת סוג דירה
          </Button>
        </li>
      </ul>
    </Chapter>
  );
}
