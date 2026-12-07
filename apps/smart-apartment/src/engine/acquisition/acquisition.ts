import { D, maybe, type Dec, type NumLike } from "../money";

/** Purchase-cost categories (one-time, paid around the purchase). Labels are customer-facing Hebrew. */
export const ACQUISITION_CATEGORIES = [
  { key: "lawyer", label: "עורך דין מטעמכם", hint: "שכר טרחה ורישום" },
  { key: "developerLegal", label: "הוצאות משפטיות לקבלן", hint: "לפי החוזה" },
  { key: "appraisal", label: "שמאות", hint: "לבנק" },
  { key: "bankFees", label: "פתיחת תיק ועמלות בנק", hint: "חד-פעמי" },
  { key: "advisor", label: "ייעוץ וליווי משכנתה", hint: "אם יש" },
  { key: "purchaseTax", label: "מס רכישה", hint: "לפי מדרגות המס, לבדיקה" },
  { key: "indexation", label: "הצמדה למדד (הערכה)", hint: "עד המסירה" },
  { key: "upgrades", label: "שדרוגים והתאמות", hint: "מטבח, חשמל, ריצוף" },
  { key: "other", label: "אחר", hint: "הובלה, חיבורים" },
] as const;

export type AcquisitionKey = (typeof ACQUISITION_CATEGORIES)[number]["key"];
export type AcquisitionItems = Record<AcquisitionKey, NumLike | null | "">;

export interface AcquisitionTotal {
  /** Sum of the entered categories; null when nothing was entered (never 0 by default). */
  total: Dec | null;
  entered: number;
  count: number;
  /** Categories with a value (including an explicit 0), in display order. */
  lines: { key: AcquisitionKey; label: string; amount: Dec }[];
  /** True when an entered value is negative or not a number. */
  invalid: boolean;
}

export function totalAcquisitionCosts(items: Partial<AcquisitionItems>): AcquisitionTotal {
  const lines: AcquisitionTotal["lines"] = [];
  let invalid = false;
  for (const c of ACQUISITION_CATEGORIES) {
    const raw = items[c.key];
    if (raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "")) continue;
    const v = maybe(raw);
    if (v === null || v.isNegative()) {
      invalid = true;
      continue;
    }
    lines.push({ key: c.key, label: c.label, amount: v });
  }
  const total = lines.length ? lines.reduce((s, l) => s.plus(l.amount), new D(0)) : null;
  return { total, entered: lines.length, count: ACQUISITION_CATEGORIES.length, lines, invalid };
}
