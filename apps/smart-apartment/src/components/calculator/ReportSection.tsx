"use client";

import { FileDown } from "lucide-react";
import { createPortal } from "react-dom";
import { FLOWPAGES } from "@/lib/runtime";
import { useCalculator } from "@/lib/calculator/store";
import { NOTES_MAX_LENGTH } from "@/lib/calculator/state";
import { FitToWidth } from "../report/FitToWidth";
import { ReportDocument } from "../report/ReportDocument";
import { Button, Chapter, Field, Note, TextArea } from "../ui";
import { ReportPicker } from "./ReportPicker";
import { useDerived } from "./useDerived";

function NotesPanel() {
  const notes = useCalculator((s) => s.notes);
  const setNotes = useCalculator((s) => s.setNotes);
  return (
    <section aria-labelledby="notes-title" className="rounded-[12px] border border-line bg-surface p-5 shadow-soft md:p-6">
      <h3 id="notes-title" className="text-[22px] font-black text-brand-deep md:text-[26px]">הערות וסיכום פגישה</h3>
      <p className="mt-1 text-[15px] text-ink-2">
        מה חשוב לזכור, מה סוכם ומה הצעדים הבאים. הטקסט נשמר רק בדפדפן במכשיר הזה ומופיע בדוח. הוא לא נשלח לשום מקום.
      </p>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Field label="הערות" hint={`${notes.notes.length.toLocaleString("he-IL")} / ${NOTES_MAX_LENGTH.toLocaleString("he-IL")} תווים`}>
          {({ id, describedBy }) => (
            <TextArea
              id={id}
              describedBy={describedBy}
              value={notes.notes}
              maxLength={NOTES_MAX_LENGTH}
              onChange={(v) => setNotes("notes", v)}
              placeholder="למשל: קומה גבוהה עדיפה, לבדוק כיווני אוויר, שאלות ליזם"
            />
          )}
        </Field>
        <Field label="סיכום הפגישה והצעדים הבאים" hint={`${notes.meetingSummary.length.toLocaleString("he-IL")} / ${NOTES_MAX_LENGTH.toLocaleString("he-IL")} תווים`}>
          {({ id, describedBy }) => (
            <TextArea
              id={id}
              describedBy={describedBy}
              value={notes.meetingSummary}
              maxLength={NOTES_MAX_LENGTH}
              onChange={(v) => setNotes("meetingSummary", v)}
              placeholder="למשל: סוג הדירה המועדף, מסמכים להכין, מועד לפגישה הבאה"
            />
          )}
        </Field>
      </div>
      <p className="mt-3 text-[13px] text-ink-2">אל תרשמו כאן פרטים מזהים כמו מספר תעודת זהות או מספר חשבון בנק.</p>
    </section>
  );
}

export function ReportSection() {
  const derived = useDerived();
  const state = useCalculator();
  return (
    <Chapter
      id="report"
      number="08"
      title="הדוח האישי שלכם"
      intro="רושמים הערות וסיכום פגישה, וכל החישובים נכנסים לדוח אחד שמוכן להדפסה ולשמירה כ-PDF. בלי להשאיר פרטים."
    >
      <ReportPicker compact />
      <div className="mt-6"><NotesPanel /></div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div
          role="region"
          aria-label="תצוגה מקדימה חזותית של הדוח. לקריאת הדוח המלא השתמשו בכפתור צפייה בדוח."
          tabIndex={0}
          className="relative h-[460px] overflow-y-auto overflow-x-hidden rounded-[12px] border border-line bg-page p-3 shadow-soft md:h-[560px] md:p-5"
        >
          {/* Visual duplicate of the full report, scaled to the width: hidden from assistive tech to avoid a second h1 and duplicate content. */}
          <FitToWidth width={760}>
            <div aria-hidden="true" inert className="overflow-hidden rounded-[4px] shadow-raised">
              <ReportDocument state={state} derived={derived} generatedAt={new Date()} />
            </div>
          </FitToWidth>
        </div>
        <div className="flex flex-col gap-4">
          {FLOWPAGES ? (
            <>
              <Button onClick={() => window.print()} className="w-full">
                <FileDown aria-hidden className="size-5" />
                שמירת הדוח כ-PDF
              </Button>
              <p className="text-[14px] text-ink-2">
                בחלון ההדפסה בוחרים &quot;שמירה כ-PDF&quot;. הטקסט בקובץ נשאר ניתן לחיפוש ולהעתקה.
              </p>
              {/* Print-only copy of the report: the page's print CSS shows only this. */}
              {typeof document !== "undefined" &&
                createPortal(
                  <div className="fp-report-print" aria-hidden="true">
                    <ReportDocument state={state} derived={derived} generatedAt={new Date()} />
                  </div>,
                  document.body,
                )}
            </>
          ) : (
            <>
              <Button href="/calculator/report" className="w-full">
                <FileDown aria-hidden className="size-5" />
                פתיחת הדוח להורדה כ-PDF
              </Button>
              <p className="text-[14px] text-ink-2">
                בעמוד הדוח לוחצים על &quot;שמירה כ-PDF&quot; ובוחרים בחלון ההדפסה &quot;שמירה כ-PDF&quot;. הטקסט בקובץ נשאר ניתן לחיפוש ולהעתקה.
              </p>
            </>
          )}
          <Note tone="info">שליחת הדוח במייל תתאפשר בהמשך. כרגע אפשר להוריד אותו ישירות.</Note>
        </div>
      </div>
    </Chapter>
  );
}
