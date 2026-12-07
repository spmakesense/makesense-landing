"use client";

import { FileDown, Presentation as PptIcon } from "lucide-react";
import { useState } from "react";
import type { PresentationModel } from "@/lib/advisor/presentation";

/**
 * End-of-meeting export of the client presentation. Both formats are produced in this browser only.
 * - PDF: the print-only deck (PrintDeck) through the browser's "Save as PDF".
 * - PPTX: an editable PowerPoint file (pptxgenjs, loaded on demand).
 * `pdf` is either a function (we are on the presentation page) or the presentation URL to open in print mode.
 */
export function ExportButtons({ model, pdf, compact = false }: { model: PresentationModel; pdf: (() => void) | string; compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const onPptx = async () => {
    setBusy(true);
    setMsg("מכין קובץ PowerPoint…");
    try {
      const { exportPptx } = await import("@/lib/advisor/exportPptx");
      await exportPptx(model);
      setMsg("קובץ PowerPoint הוכן להורדה.");
    } catch {
      setMsg("לא הצלחנו להכין את הקובץ. נסו שוב.");
    } finally {
      setBusy(false);
    }
  };
  const onPdf = () => {
    if (typeof pdf === "function") pdf();
    else window.open(`${pdf}?print=1`, "_blank", "noopener");
  };

  const cls = compact
    ? "inline-flex min-h-11 items-center gap-1.5 rounded-[10px] px-2.5 text-[14px] font-semibold text-brand hover:bg-cyan-light disabled:opacity-50"
    : "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[12px] border border-brand/40 bg-surface px-4 text-[15px] font-semibold text-brand hover:border-brand hover:bg-cyan-light disabled:opacity-50";
  return (
    <div className={compact ? "flex items-center" : "flex flex-col gap-2"}>
      <div className={compact ? "flex items-center gap-0.5" : "flex flex-wrap gap-2"}>
        <button type="button" onClick={onPdf} className={cls} aria-label="ייצוא המצגת ל-PDF">
          <FileDown aria-hidden className="size-5" />
          PDF
        </button>
        <button type="button" onClick={() => void onPptx()} disabled={busy} className={cls} aria-label="ייצוא המצגת ל-PowerPoint">
          <PptIcon aria-hidden className="size-5" />
          PPTX
        </button>
      </div>
      <p role="status" className={msg ? (compact ? "sr-only" : "text-[13px] text-ink-2") : "sr-only"}>
        {msg ?? ""}
      </p>
    </div>
  );
}
