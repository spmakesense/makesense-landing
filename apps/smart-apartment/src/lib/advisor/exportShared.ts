import type { PresentationModel, PresentationUnit } from "./presentation";

/**
 * Shared by the PDF (print) and PPTX exports. Everything here reads only the allow-listed PresentationModel,
 * so internal notes and provenance can never reach an exported file.
 */
export const UNIT_COLUMNS: { label: string; get: (u: PresentationUnit, i: number) => string }[] = [
  { label: "#", get: (_u, i) => String(i + 1) },
  { label: "דירה", get: (u) => u.title },
  { label: "חדרים", get: (u) => u.rooms },
  { label: "קומה", get: (u) => u.floor },
  { label: "שטח", get: (u) => u.area },
  { label: "מחיר", get: (u) => u.price },
  { label: "משכנתה", get: (u) => u.mortgage },
  { label: "החזר חודשי", get: (u) => u.payment },
  { label: "התאמה", get: (u) => (u.taken ? "נבחרה" : u.suitability) },
];

export const SCHEDULE_COLUMNS: { label: string; get: (r: PresentationModel["schedule"][number]) => string }[] = [
  { label: "שלב", get: (r) => r.label },
  { label: "אחוז", get: (r) => r.percent },
  { label: "מועד", get: (r) => r.date || "—" },
  { label: "סכום", get: (r) => r.amount },
  { label: "מהון עצמי", get: (r) => r.fromEquity },
  { label: "ממשכנתה", get: (r) => r.fromMortgage },
];

export const SCHEDULE_DISCLAIMER = "לא כולל הצמדה למדד תשומות הבנייה. האחוזים והמועדים נקבעים בחוזה.";
export const ILLUSTRATION_NOTE = "החישובים מבוססים על הנחות להמחשה.";
export const MAX_UNIT_ROWS = 10;

export function unitsFor(m: PresentationModel, key: string): PresentationUnit[] {
  if (key === "ranked") return m.ranked.slice(0, MAX_UNIT_ROWS);
  if (key === "compare") return m.favorites.slice(0, MAX_UNIT_ROWS);
  if (key === "shortlist") return m.shortlist.slice(0, MAX_UNIT_ROWS);
  return [];
}

/** ASCII file name: some browsers (and headless Chromium) drop non-Latin download names. The client label is inside the file. */
export function exportFileName(_m: PresentationModel, ext: "pptx" | "pdf", date = new Date()): string {
  return `MAKE-SENSE-meeting-summary-${date.toISOString().slice(0, 10)}.${ext}`;
}

export function todayHe(date = new Date()): string {
  return date.toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" });
}
