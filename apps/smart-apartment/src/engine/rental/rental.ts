import { d, max, maybe, sum, ZERO, type Dec, type NumLike } from "../money";
import { statusFrom, type CalcStatus, type Issue, type Step } from "../types";

export type OperatingExpenseKey =
  | "maintenance"
  | "insurance"
  | "management"
  | "buildingFees"
  | "repairsReserve"
  | "taxes"
  | "other";

export const OPERATING_EXPENSE_LABELS: Record<OperatingExpenseKey, string> = {
  maintenance: "תחזוקה",
  insurance: "ביטוח",
  management: "ניהול נכס",
  buildingFees: "ועד בית והוצאות בניין על הבעלים",
  repairsReserve: "רזרבה לתיקונים",
  taxes: "מסים (אם אומתו)",
  other: "הוצאות אחרות",
};

export interface RentalInput {
  monthlyRent: NumLike | null;
  vacantMonthsPerYear: NumLike | null;
  /** ANNUAL amounts. null = not entered → excluded and listed as such (never treated as known zero). */
  annualOperatingExpenses: Partial<Record<OperatingExpenseKey, NumLike | null>>;
  purchasePrice: NumLike | null;
  acquisitionExpenses: NumLike | null;
  renovationExpenses: NumLike | null;
  furnishingExpenses: NumLike | null;
  monthlyMortgagePayment: NumLike | null;
  /** Cash actually invested (equity used). Cash-on-cash is computed only when this is positive. */
  actualCashInvested?: NumLike | null;
}

export interface RentalResult {
  status: CalcStatus;
  issues: Issue[];
  steps: Step[];
  grossAnnualRent: Dec | null;
  effectiveAnnualRent: Dec | null;
  averageEffectiveMonthlyRent: Dec | null;
  annualOperatingExpenses: Dec | null;
  monthlyOperatingExpenses: Dec | null;
  netOperatingIncome: Dec | null;
  totalAcquisitionCost: Dec | null;
  /** Percent values (e.g. 3.25 = 3.25%). */
  grossYield: Dec | null;
  netYieldBeforeFinancing: Dec | null;
  annualDebtService: Dec | null;
  annualCashFlow: Dec | null;
  monthlyCashFlow: Dec | null;
  requiredMonthlyContribution: Dec | null;
  breakEvenMonthlyRent: Dec | null;
  cashOnCashReturn: Dec | null;
  excludedCosts: string[];
}

export interface RentalScenario {
  /** e.g. -0.1 = rent 10% lower */
  rentChange?: NumLike;
  /** absolute monthly ILS added to the mortgage payment */
  paymentIncrease?: NumLike;
  extraVacantMonths?: NumLike;
  /** e.g. 0.2 = maintenance & repairs 20% higher */
  maintenanceIncrease?: NumLike;
}

/**
 * Rental yield & leveraged cash flow (CALCULATIONS.md §4). Starts after delivery;
 * no rent is assumed during construction. Property yield and leveraged cash flow are distinct.
 */
export function calculateRental(input: RentalInput): RentalResult {
  const issues: Issue[] = [];
  const steps: Step[] = [];
  const excludedCosts: string[] = [];

  const read = (v: NumLike | null | undefined, field: string, label: string, required: boolean) => {
    const x = maybe(v ?? null);
    if (x === null) {
      if (required) issues.push({ code: `missing_${field}`, severity: "error", field, message: `יש להזין ${label}.` });
      return null;
    }
    if (x.isNegative()) {
      issues.push({ code: `invalid_${field}`, severity: "error", field, message: `${label} לא יכול להיות שלילי.` });
      return null;
    }
    return x;
  };

  const rent = read(input.monthlyRent, "monthlyRent", "שכר דירה חודשי צפוי", true);
  const vacancy = read(input.vacantMonthsPerYear, "vacantMonthsPerYear", "מספר חודשי אי-השכרה בשנה", true);
  if (vacancy !== null && vacancy.gt(12))
    issues.push({ code: "invalid_vacancy", severity: "error", field: "vacantMonthsPerYear", message: "מספר חודשי אי-ההשכרה לא יכול לעלות על 12." });
  const price = read(input.purchasePrice, "purchasePrice", "מחיר רכישה", true);
  const acq = read(input.acquisitionExpenses, "acquisitionExpenses", "הוצאות רכישה", false);
  const reno = read(input.renovationExpenses, "renovationExpenses", "הוצאות שיפוץ", false);
  const furn = read(input.furnishingExpenses, "furnishingExpenses", "הוצאות ריהוט", false);
  const pmt = read(input.monthlyMortgagePayment, "monthlyMortgagePayment", "החזר משכנתה חודשי", false);

  const opex: Dec[] = [];
  (Object.keys(OPERATING_EXPENSE_LABELS) as OperatingExpenseKey[]).forEach((k) => {
    const v = read(input.annualOperatingExpenses[k], `opex_${k}`, OPERATING_EXPENSE_LABELS[k], false);
    if (v === null) excludedCosts.push(OPERATING_EXPENSE_LABELS[k]);
    else opex.push(v);
  });
  if (acq === null) excludedCosts.push("הוצאות רכישה");
  if (pmt === null) excludedCosts.push("החזר משכנתה");

  const res: RentalResult = {
    status: "incomplete",
    issues,
    steps,
    grossAnnualRent: null,
    effectiveAnnualRent: null,
    averageEffectiveMonthlyRent: null,
    annualOperatingExpenses: null,
    monthlyOperatingExpenses: null,
    netOperatingIncome: null,
    totalAcquisitionCost: null,
    grossYield: null,
    netYieldBeforeFinancing: null,
    annualDebtService: null,
    annualCashFlow: null,
    monthlyCashFlow: null,
    requiredMonthlyContribution: null,
    breakEvenMonthlyRent: null,
    cashOnCashReturn: null,
    excludedCosts,
  };
  if (issues.some((i) => i.severity === "error") || rent === null || vacancy === null || price === null) {
    res.status = statusFrom(issues);
    return res;
  }

  const occupied = d(12).minus(vacancy);
  const annualOpex = sum(opex);
  const grossAnnualRent = rent.times(12);
  const effectiveAnnualRent = rent.times(occupied);
  const noi = effectiveAnnualRent.minus(annualOpex);
  const totalAcquisitionCost = price.plus(acq ?? ZERO).plus(reno ?? ZERO).plus(furn ?? ZERO);

  res.grossAnnualRent = grossAnnualRent;
  res.effectiveAnnualRent = effectiveAnnualRent;
  res.averageEffectiveMonthlyRent = effectiveAnnualRent.div(12);
  res.annualOperatingExpenses = annualOpex;
  res.monthlyOperatingExpenses = annualOpex.div(12);
  res.netOperatingIncome = noi;
  res.totalAcquisitionCost = totalAcquisitionCost;

  if (price.isZero()) {
    issues.push({ code: "zero_purchase_price", severity: "warning", field: "purchasePrice", message: "מחיר רכישה 0 — לא ניתן לחשב תשואה." });
  } else {
    res.grossYield = grossAnnualRent.div(price).times(100);
  }
  if (totalAcquisitionCost.gt(0)) res.netYieldBeforeFinancing = noi.div(totalAcquisitionCost).times(100);

  steps.push(
    { label: "שכר דירה שנתי ברוטו", formula: "שכר דירה חודשי × 12", value: grossAnnualRent, unit: "ILS" },
    { label: "שכר דירה שנתי בפועל", formula: "שכר דירה חודשי × (12 − חודשי אי-השכרה)", value: effectiveAnnualRent, unit: "ILS" },
    { label: "הכנסה תפעולית נטו", formula: "שכר דירה בפועל − הוצאות תפעול שנתיות", value: noi, unit: "ILS" },
    { label: "תשואה ברוטו", formula: "שכר דירה שנתי ברוטו ÷ מחיר רכישה", value: res.grossYield, unit: "percent" },
    { label: "תשואה נטו לפני מימון", formula: "הכנסה תפעולית נטו ÷ עלות רכישה כוללת", value: res.netYieldBeforeFinancing, unit: "percent" },
  );

  if (pmt !== null) {
    const debt = pmt.times(12);
    const annualCF = noi.minus(debt);
    const monthlyCF = annualCF.div(12);
    res.annualDebtService = debt;
    res.annualCashFlow = annualCF;
    res.monthlyCashFlow = monthlyCF;
    res.requiredMonthlyContribution = max(ZERO, monthlyCF.neg());
    if (occupied.gt(0)) res.breakEvenMonthlyRent = debt.plus(annualOpex).div(occupied);
    else
      issues.push({ code: "no_occupied_months", severity: "warning", field: "vacantMonthsPerYear", message: "אין חודשי השכרה בשנה — לא ניתן לחשב שכר דירה לאיזון." });
    const invested = maybe(input.actualCashInvested ?? null);
    if (invested !== null && invested.gt(0)) res.cashOnCashReturn = annualCF.div(invested).times(100);
    steps.push(
      { label: "תזרים שנתי", formula: "הכנסה תפעולית נטו − החזרי משכנתה שנתיים", value: annualCF, unit: "ILS" },
      { label: "שכר דירה לאיזון", formula: "(החזרי משכנתה שנתיים + הוצאות תפעול) ÷ חודשי השכרה", value: res.breakEvenMonthlyRent, unit: "ILS" },
    );
  }

  res.status = statusFrom(issues);
  return res;
}

/** Downside scenario: returns a modified copy of the input. */
export function applyRentalScenario(input: RentalInput, s: RentalScenario): RentalInput {
  const rent = maybe(input.monthlyRent);
  const vac = maybe(input.vacantMonthsPerYear);
  const pmt = maybe(input.monthlyMortgagePayment);
  const mi = maybe(s.maintenanceIncrease ?? null);
  const opex = { ...input.annualOperatingExpenses };
  if (mi !== null) {
    for (const k of ["maintenance", "repairsReserve"] as const) {
      const v = maybe(opex[k] ?? null);
      if (v !== null) opex[k] = v.times(d(1).plus(mi));
    }
  }
  return {
    ...input,
    monthlyRent: rent === null ? null : rent.times(d(1).plus(s.rentChange ?? 0)),
    vacantMonthsPerYear: vac === null ? null : D_min12(vac.plus(s.extraVacantMonths ?? 0)),
    monthlyMortgagePayment: pmt === null ? null : pmt.plus(s.paymentIncrease ?? 0),
    annualOperatingExpenses: opex,
  };
}

function D_min12(x: Dec): Dec {
  return x.gt(12) ? d(12) : x;
}
