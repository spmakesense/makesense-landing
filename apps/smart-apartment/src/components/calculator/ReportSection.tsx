"use client";

import { FileDown } from "lucide-react";
import { useCalculator } from "@/lib/calculator/store";
import { ReportDocument } from "../report/ReportDocument";
import { Button, Chapter, Note } from "../ui";
import { useDerived } from "./useDerived";

export function ReportSection() {
  const derived = useDerived();
  const state = useCalculator();
  return (
    <Chapter
      id="report"
      number="07"
      title="הדוח האישי שלכם"
      intro="כל החישובים מסוכמים בדוח אחד. אפשר לעיין בו כאן, לפתוח אותו בעמוד נפרד ולשמור אותו כקובץ PDF. לא צריך להשאיר פרטים."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div
          role="region"
          aria-label="תצוגה מקדימה חזותית של הדוח. לקריאת הדוח המלא השתמשו בכפתור צפייה בדוח."
          tabIndex={0}
          className="relative h-[560px] overflow-auto rounded-[12px] border border-line bg-page p-3 shadow-soft md:p-5"
        >
          {/* Visual duplicate of the full report: hidden from assistive tech to avoid a second h1 and duplicate content. */}
          <div aria-hidden="true" inert className="mx-auto w-fit max-w-[820px] overflow-hidden rounded-[4px] shadow-raised">
            <ReportDocument state={state} derived={derived} generatedAt={new Date()} />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Button href="/calculator/report" className="w-full">
            <FileDown aria-hidden className="size-5" />
            פתיחת הדוח להורדה כ-PDF
          </Button>
          <p className="text-[14px] text-ink-2">
            בעמוד הדוח לוחצים על &quot;שמירה כ-PDF&quot; ובוחרים בחלון ההדפסה &quot;שמירה כ-PDF&quot;. הטקסט בקובץ נשאר ניתן לחיפוש ולהעתקה.
          </p>
          <Note tone="info">שליחת הדוח במייל תתאפשר בהמשך. כרגע אפשר להוריד אותו ישירות.</Note>
        </div>
      </div>
    </Chapter>
  );
}
