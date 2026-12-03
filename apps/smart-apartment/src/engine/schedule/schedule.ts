import { D, maybe, type Dec } from "../money";
import { statusFrom, type CalcStatus, type Issue } from "../types";

export interface MilestoneInput {
  id: string;
  label: string;
  /** Percent of the price, e.g. "10" for 10%. */
  percent: string;
  date: string;
}

export interface ScheduleRow {
  id: string;
  label: string;
  date: string;
  percent: Dec | null;
  amount: Dec | null;
  /** Paid from equity (equity is used first). */
  fromEquity: Dec | null;
  /** Paid from the mortgage. */
  fromMortgage: Dec | null;
  cumulative: Dec | null;
}

export interface ScheduleResult {
  status: CalcStatus;
  issues: Issue[];
  rows: ScheduleRow[];
  totalPercent: Dec;
  totalAmount: Dec | null;
}

/**
 * Construction payment schedule. Each milestone is a percent of the VAT-inclusive price.
 * Equity available for the purchase is used first, then the mortgage. The percentages must add up to 100%.
 * Construction-index linkage is NOT included (it depends on the contract) and is listed as excluded by the UI.
 */
export function buildPaymentSchedule(price: Dec | null, equityForPurchase: Dec | null, milestones: MilestoneInput[]): ScheduleResult {
  const issues: Issue[] = [];
  if (price === null) issues.push({ code: "missing_price", severity: "error", message: "אין מחיר לדירה.", field: "price" });
  let totalPercent = new D(0);
  let cumulative = new D(0);
  let equityLeft = equityForPurchase ?? null;
  const rows: ScheduleRow[] = milestones.map((m) => {
    const pct = maybe(m.percent);
    if (pct === null) issues.push({ code: "missing_percent", severity: "error", message: `חסר אחוז בשלב "${m.label || "ללא שם"}".`, field: m.id });
    else if (pct.lt(0)) issues.push({ code: "negative_percent", severity: "error", message: "אחוז תשלום לא יכול להיות שלילי.", field: m.id });
    else totalPercent = totalPercent.plus(pct);
    const amount = price && pct && pct.gte(0) ? price.times(pct).div(100) : null;
    let fromEquity: Dec | null = null;
    let fromMortgage: Dec | null = null;
    if (amount && equityLeft !== null) {
      fromEquity = D.min(amount, D.max(equityLeft, 0));
      fromMortgage = amount.minus(fromEquity);
      equityLeft = equityLeft.minus(fromEquity);
    }
    if (amount) cumulative = cumulative.plus(amount);
    return { id: m.id, label: m.label, date: m.date, percent: pct, amount, fromEquity, fromMortgage, cumulative: amount ? cumulative : null };
  });
  if (milestones.length === 0) issues.push({ code: "no_milestones", severity: "error", message: "לא הוגדרו שלבי תשלום." });
  else if (!totalPercent.eq(100))
    issues.push({ code: "percent_not_100", severity: "error", message: `סכום האחוזים הוא ${totalPercent.toString()}% ולא 100%.` });
  if (equityForPurchase === null) issues.push({ code: "missing_equity", severity: "warning", message: "לא ידוע ההון העצמי, לכן אין חלוקה בין הון עצמי למשכנתה." });
  return {
    status: statusFrom(issues),
    issues,
    rows,
    totalPercent,
    totalAmount: price && totalPercent.eq(100) ? price : null,
  };
}
