import { D, maybe, type Dec, type NumLike } from "../money";
import { statusFrom, type CalcStatus, type Issue } from "../types";

/**
 * Typical contractor payment schedule for a subsidized-housing apartment (CALCULATIONS.md §11):
 *   7% at signing, 13% within 45 days, five payments of 14%, a final 10% at delivery.
 * The first 20% (signing + 45 days) is not linked to the construction-input index; every later payment is
 * linked on `linkedShare` (default 50%) of its amount.
 *
 * Timing (illustration): signing = month 0, the 13% = month 1.5, the five 14% payments are evenly spaced
 * and the final 10% falls on `monthsToDelivery`.
 * Estimated indexation of a payment = amount × linkedShare × ((1 + annual index rate)^(month / 12) − 1).
 *
 * Funding order: equity available for the purchase first, then the mortgage. Indexation is an addition on top of
 * the price; it is not part of the calculated mortgage and is shown separately.
 */
export const CONTRACTOR_SCHEDULE = [
  { id: "signing", label: "בחתימת החוזה", percent: 7, linked: false },
  { id: "45days", label: "תוך 45 יום", percent: 13, linked: false },
  { id: "p1", label: "פעימה 1", percent: 14, linked: true },
  { id: "p2", label: "פעימה 2", percent: 14, linked: true },
  { id: "p3", label: "פעימה 3", percent: 14, linked: true },
  { id: "p4", label: "פעימה 4", percent: 14, linked: true },
  { id: "p5", label: "פעימה 5", percent: 14, linked: true },
  { id: "final", label: "פעימה אחרונה (מסירה)", percent: 10, linked: true },
] as const;

export interface ContractorScheduleInput {
  price: NumLike | null;
  equityForPurchase: NumLike | null;
  /** Annual construction-input index change as a fraction (0.03 = 3%). null = not entered. */
  annualIndexRate: NumLike | null;
  monthsToDelivery: NumLike | null;
  /** Linked share of each linked payment, as a fraction. Default 0.5. */
  linkedShare?: NumLike;
}

export interface ContractorRow {
  id: string;
  label: string;
  percent: Dec;
  month: Dec | null;
  linked: boolean;
  amount: Dec | null;
  fromEquity: Dec | null;
  fromMortgage: Dec | null;
  /** Estimated indexation on this payment; null when the rate or timing is missing. 0 for unlinked payments. */
  indexation: Dec | null;
  totalWithIndexation: Dec | null;
}

export interface ContractorScheduleResult {
  status: CalcStatus;
  issues: Issue[];
  rows: ContractorRow[];
  totals: { amount: Dec | null; fromEquity: Dec | null; fromMortgage: Dec | null; indexation: Dec | null; withIndexation: Dec | null };
  linkedShare: Dec;
}

export function contractorPaymentMonth(index: number, monthsToDelivery: Dec): Dec {
  if (index === 0) return new D(0);
  if (index === 1) return new D(1.5);
  // Payments 2..7 (the five 14% and the final 10%) are evenly spaced up to delivery.
  return monthsToDelivery.times(index - 1).div(6);
}

export function buildContractorSchedule(input: ContractorScheduleInput): ContractorScheduleResult {
  const issues: Issue[] = [];
  const price = maybe(input.price);
  const equity = maybe(input.equityForPurchase);
  const rate = maybe(input.annualIndexRate);
  const months = maybe(input.monthsToDelivery);
  const linkedShare = maybe(input.linkedShare ?? 0.5) ?? new D(0.5);

  if (price === null) issues.push({ code: "missing_price", severity: "error", field: "price", message: "אין מחיר לדירה הנבחרת." });
  if (equity === null) issues.push({ code: "missing_equity", severity: "warning", field: "equity", message: "לא ידוע ההון העצמי, לכן אין חלוקה בין הון עצמי למשכנתה." });
  if (rate === null) issues.push({ code: "missing_index_rate", severity: "warning", field: "indexRate", message: "לא הוזן מדד תשומות שנתי משוער, לכן ההצמדה לא חושבה." });
  else if (rate.lt(-0.5) || rate.gt(0.5)) issues.push({ code: "invalid_index_rate", severity: "error", field: "indexRate", message: "מדד שנתי משוער צריך להיות בין ‎-50% ל-50%." });
  if (months === null) issues.push({ code: "missing_months", severity: "warning", field: "monthsToDelivery", message: "לא הוזן מועד מסירה משוער, לכן ההצמדה לא חושבה." });
  else if (months.lt(3) || months.gt(120)) issues.push({ code: "invalid_months", severity: "error", field: "monthsToDelivery", message: "חודשים עד מסירה צריכים להיות בין 3 ל-120." });

  const rateOk = rate !== null && !issues.some((i) => i.code === "invalid_index_rate");
  const monthsOk = months !== null && !issues.some((i) => i.code === "invalid_months");
  let equityLeft = equity;

  const rows: ContractorRow[] = CONTRACTOR_SCHEDULE.map((m, i) => {
    const percent = new D(m.percent);
    const month = monthsOk ? contractorPaymentMonth(i, months!) : null;
    const amount = price ? price.times(percent).div(100) : null;
    let fromEquity: Dec | null = null;
    let fromMortgage: Dec | null = null;
    if (amount && equityLeft !== null) {
      fromEquity = D.min(amount, D.max(equityLeft, 0));
      fromMortgage = amount.minus(fromEquity);
      equityLeft = equityLeft.minus(fromEquity);
    }
    let indexation: Dec | null = null;
    if (amount) {
      if (!m.linked) indexation = new D(0);
      else if (rateOk && month !== null) indexation = amount.times(linkedShare).times(new D(1).plus(rate!).pow(month.div(12)).minus(1));
    }
    return {
      id: m.id,
      label: m.label,
      percent,
      month,
      linked: m.linked,
      amount,
      fromEquity,
      fromMortgage,
      indexation,
      totalWithIndexation: amount && indexation !== null ? amount.plus(indexation) : null,
    };
  });

  const sum = (pick: (r: ContractorRow) => Dec | null) =>
    rows.every((r) => pick(r) !== null) ? rows.reduce((s, r) => s.plus(pick(r)!), new D(0)) : null;
  return {
    status: statusFrom(issues),
    issues,
    rows,
    totals: {
      amount: sum((r) => r.amount),
      fromEquity: sum((r) => r.fromEquity),
      fromMortgage: sum((r) => r.fromMortgage),
      indexation: sum((r) => r.indexation),
      withIndexation: sum((r) => r.totalWithIndexation),
    },
    linkedShare,
  };
}
