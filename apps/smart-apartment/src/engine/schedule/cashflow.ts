import { maybe, ZERO, type Dec, type NumLike } from "../money";
import { monthlyPayment, validateLoanTerms } from "../mortgage/amortization";
import { statusFrom, type CalcStatus, type Issue } from "../types";

/**
 * Monthly housing cost while the apartment is being built (CALCULATIONS.md §12).
 *
 * The mortgage is drawn in tranches, one per contractor payment that the mortgage funds (contractor.ts).
 * A tranche drawn in month m starts its repayment in month floor(m) + 1.
 * - "full": every tranche is repaid as its own Spitzer loan over the full term from its first payment.
 * - "interest": until delivery each drawn tranche pays interest only (amount × r / 12); from delivery the whole
 *   drawn amount is repaid as one Spitzer loan over the full term.
 * Current rent is paid every month before delivery (month < T) and stops at delivery (the household moves in).
 * Months run from signing (0) to delivery + `monthsAfterDelivery`.
 */
export type ConstructionRepayment = "full" | "interest";

export interface ConstructionCashflowInput {
  tranches: { month: Dec | null; amount: Dec | null }[];
  annualRate: NumLike | null;
  years: NumLike | null;
  /** Monthly rent paid today. null = not entered (the chart shows the mortgage only). */
  currentRent: NumLike | null;
  monthsToDelivery: NumLike | null;
  mode: ConstructionRepayment;
  monthsAfterDelivery?: number;
}

export interface CashflowPoint {
  month: number;
  rent: Dec;
  mortgage: Dec;
  total: Dec;
}

export interface ConstructionCashflowResult {
  status: CalcStatus;
  issues: Issue[];
  points: CashflowPoint[];
  deliveryMonth: number | null;
  hasRent: boolean;
  summary: {
    /** Highest monthly cost (rent + mortgage) before delivery, and its month. */
    peakBeforeDelivery: Dec | null;
    peakMonth: number | null;
    /** Months in which rent and a mortgage repayment are both paid. */
    overlapMonths: number | null;
    /** Mortgage repayment from delivery on. */
    paymentAfterDelivery: Dec | null;
    rentUntilDelivery: Dec | null;
    mortgageUntilDelivery: Dec | null;
  };
}

function empty(issues: Issue[]): ConstructionCashflowResult {
  return {
    status: statusFrom(issues),
    issues,
    points: [],
    deliveryMonth: null,
    hasRent: false,
    summary: { peakBeforeDelivery: null, peakMonth: null, overlapMonths: null, paymentAfterDelivery: null, rentUntilDelivery: null, mortgageUntilDelivery: null },
  };
}

export function buildConstructionCashflow(input: ConstructionCashflowInput): ConstructionCashflowResult {
  const rate = maybe(input.annualRate);
  const years = maybe(input.years);
  const T = maybe(input.monthsToDelivery);
  const rentIn = maybe(input.currentRent);
  const issues: Issue[] = [...validateLoanTerms(rate, years)];
  if (T === null || T.lt(3) || T.gt(120))
    issues.push({ code: "missing_months", severity: "error", field: "monthsToDelivery", message: "צריך מועד מסירה משוער (3–120 חודשים)." });
  if (input.tranches.length === 0 || input.tranches.some((t) => t.month === null || t.amount === null))
    issues.push({ code: "missing_schedule", severity: "error", field: "schedule", message: "אין לוח תשלומים מלא לדירה הנבחרת (צריך מחיר והון עצמי)." });
  if (rentIn !== null && rentIn.isNegative())
    issues.push({ code: "invalid_rent", severity: "error", field: "currentRent", message: "שכר הדירה לא יכול להיות שלילי." });
  if (rentIn === null)
    issues.push({ code: "missing_rent", severity: "warning", field: "currentRent", message: "לא הוזן שכר דירה נוכחי, לכן הגרף מציג רק את המשכנתה." });
  if (issues.some((i) => i.severity === "error")) return empty(issues);

  const r = rate!;
  const n = years!;
  const delivery = Math.ceil(T!.toNumber());
  const horizon = delivery + (input.monthsAfterDelivery ?? 12);
  const rent = rentIn ?? ZERO;
  const draws = input.tranches
    .filter((t) => t.amount!.gt(0))
    .map((t) => ({ start: Math.floor(t.month!.toNumber()) + 1, amount: t.amount!, pmt: monthlyPayment(t.amount!, r, n) }));
  const totalDrawn = draws.reduce((s, t) => s.plus(t.amount), ZERO);
  const afterDelivery = input.mode === "full" ? draws.reduce((s, t) => s.plus(t.pmt), ZERO) : monthlyPayment(totalDrawn, r, n);

  const points: CashflowPoint[] = [];
  for (let m = 0; m <= horizon; m++) {
    let mortgage = ZERO;
    if (input.mode === "interest" && m >= delivery) mortgage = afterDelivery;
    else
      for (const t of draws) {
        if (m < t.start) continue;
        mortgage = mortgage.plus(input.mode === "full" ? t.pmt : t.amount.times(r).div(12));
      }
    const rentM = m < delivery ? rent : ZERO;
    points.push({ month: m, rent: rentM, mortgage, total: rentM.plus(mortgage) });
  }

  const before = points.filter((p) => p.month < delivery);
  const peak = before.reduce<CashflowPoint | null>((b, p) => (b === null || p.total.gt(b.total) ? p : b), null);
  const hasRent = rentIn !== null && rentIn.gt(0);
  return {
    status: statusFrom(issues),
    issues,
    points,
    deliveryMonth: delivery,
    hasRent,
    summary: {
      peakBeforeDelivery: peak?.total ?? null,
      peakMonth: peak?.month ?? null,
      overlapMonths: rentIn === null ? null : before.filter((p) => p.rent.gt(0) && p.mortgage.gt(0)).length,
      paymentAfterDelivery: afterDelivery,
      rentUntilDelivery: rentIn === null ? null : before.reduce((s, p) => s.plus(p.rent), ZERO),
      mortgageUntilDelivery: before.reduce((s, p) => s.plus(p.mortgage), ZERO),
    },
  };
}
