import type { PagePart } from "./store";

export const PARTS: { id: PagePart; n: string; label: string; short: string; intro: string }[] = [
  { id: "setup", n: "1", label: "אפיון והזנת פרטים", short: "הזנת פרטים", intro: "פרויקט, דירות, מסגרת פיננסית והנחות. כל מה שנכנס לחישוב." },
  { id: "results", n: "2", label: "צפייה בנתוני הדוח", short: "נתוני הדוח", intro: "מחירים, משכנתה, לוח תשלומים, תשואה והדוח המסכם." },
];

/** Chapters of each part, in page order. `id` is the chapter's element id. */
export const NAV: { id: string; part: PagePart; label: string }[] = [
  { id: "project", part: "setup", label: "פרויקט" },
  { id: "apartments", part: "setup", label: "דירות" },
  { id: "finance", part: "setup", label: "מסגרת פיננסית" },
  { id: "schedule-setup", part: "setup", label: "הנחות תשלומים" },
  { id: "rental-setup", part: "setup", label: "הנחות השכרה" },
  { id: "notes", part: "setup", label: "הערות" },
  { id: "prices", part: "results", label: "מחירים" },
  { id: "mortgage", part: "results", label: "משכנתה" },
  { id: "schedule", part: "results", label: "לוח תשלומים" },
  { id: "rental", part: "results", label: "תשואה" },
  { id: "guide", part: "results", label: "מדריך" },
  { id: "report", part: "results", label: "דוח" },
];

export function partOf(id: string): PagePart | null {
  if (id === "results") return "results";
  if (id === "setup") return "setup";
  return NAV.find((n) => n.id === id)?.part ?? null;
}
