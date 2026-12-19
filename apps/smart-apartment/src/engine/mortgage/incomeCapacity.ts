import { maybe, ZERO, type Dec, type NumLike } from "../money";
import { statusFrom, type CalcStatus, type Issue, type Step } from "../types";
import { maxPrincipalForPayment, monthlyPayment, validateLoanTerms } from "./amortization";

/**
 * Repayment capacity from income (CALCULATIONS.md §14).
 * Disposable income = net monthly income − existing monthly obligations.
 * Maximum repayment = disposable income × repayment cap (default 35%, at most 40%).
 * Maximum mortgage = the principal whose Spitzer payment equals the maximum repayment.
 * Required income for a target mortgage = its payment ÷ cap + obligations.
 * An illustration of household capacity, not a bank approval.
 */
export const PAYMENT_CAP_DEFAULT_PERCENT = 35;
export const PAYMENT_CAP_MAX_PERCENT = 40;

export interface IncomeCapacityInput {
  monthlyNetIncome: NumLike | null;
  existingMonthlyObligations: NumLike | null;
  /** Fraction, e.g. 0.35. Must be > 0 and <= 0.40. */
  paymentCapRatio: NumLike | null;
  annualRate: NumLike | null;
  years: NumLike | null;
  /** The mortgage the household wants. null = no target. */
  targetMortgage?: NumLike | null;
}

export interface IncomeCapacityResult {
  status: CalcStatus;
  issues: Issue[];
  steps: Step[];
  capRatio: Dec | null;
  disposableIncome: Dec | null;
  maxMonthlyPayment: Dec | null;
  maxMortgage: Dec | null;
  targetMortgage: Dec | null;
  targetMonthlyPayment: Dec | null;
  /** Net monthly income needed for the target mortgage under the cap. */
  requiredIncome: Dec | null;
  /** requiredIncome − income when positive; 0 when the income is enough; null when unknown. */
  incomeShortfall: Dec | null;
}

export function incomeCapacity(input: IncomeCapacityInput): IncomeCapacityResult {
  const issues: Issue[] = [];
  const steps: Step[] = [];
  const income = maybe(input.monthlyNetIncome);
  const obligations = maybe(input.existingMonthlyObligations) ?? ZERO;
  let cap = maybe(input.paymentCapRatio);
  const rate = maybe(input.annualRate);
  const years = maybe(input.years);
  const target = maybe(input.targetMortgage ?? null);

  if (income !== null && income.isNegative())
    issues.push({ code: "invalid_income", severity: "error", field: "monthlyNetIncome", message: "הכנסה חודשית לא יכולה להיות שלילית." });
  if (obligations.isNegative())
    issues.push({ code: "invalid_obligations", severity: "error", field: "existingMonthlyObligations", message: "התחייבויות חודשיות לא יכולות להיות שליליות." });
  if (cap !== null && (cap.lte(0) || cap.gt(PAYMENT_CAP_MAX_PERCENT / 100))) {
    issues.push({
      code: "invalid_payment_cap",
      severity: "error",
      field: "paymentCapRatio",
      message: `תקרת ההחזר חייבת להיות בין 1% ל-${PAYMENT_CAP_MAX_PERCENT}% מההכנסה הפנויה.`,
    });
    cap = null;
  }
  if (cap === null && !issues.some((i) => i.field === "paymentCapRatio"))
    issues.push({ code: "missing_payment_cap", severity: "error", field: "paymentCapRatio", message: "חסרה תקרת החזר מההכנסה הפנויה." });
  if (income === null)
    issues.push({ code: "missing_income", severity: "error", field: "monthlyNetIncome", message: "חסרה הכנסה חודשית נטו." });
  const termIssues = validateLoanTerms(rate, years);
  issues.push(...termIssues);
  const termsOk = rate !== null && years !== null && termIssues.length === 0;

  const res: IncomeCapacityResult = {
    status: "incomplete",
    issues,
    steps,
    capRatio: cap,
    disposableIncome: null,
    maxMonthlyPayment: null,
    maxMortgage: null,
    targetMortgage: target,
    targetMonthlyPayment: null,
    requiredIncome: null,
    incomeShortfall: null,
  };

  if (income !== null && !income.isNegative() && !obligations.isNegative()) {
    const disposable = income.minus(obligations);
    res.disposableIncome = disposable;
    steps.push({ label: "הכנסה פנויה", formula: "הכנסה נטו − התחייבויות חודשיות", value: disposable, unit: "ILS" });
    if (disposable.lte(0))
      issues.push({ code: "no_disposable_income", severity: "warning", field: "existingMonthlyObligations", message: "ההתחייבויות החודשיות שוות להכנסה או גבוהות ממנה." });
    if (cap !== null) {
      const maxPmt = disposable.gt(0) ? disposable.times(cap) : ZERO;
      res.maxMonthlyPayment = maxPmt;
      steps.push({ label: "החזר חודשי מרבי", formula: "הכנסה פנויה × תקרת ההחזר", value: maxPmt, unit: "ILS" });
      if (termsOk) {
        res.maxMortgage = maxPmt.gt(0) ? maxPrincipalForPayment(maxPmt, rate!, years!) : ZERO;
        steps.push({ label: "משכנתה מרבית לפי ההכנסה", formula: "הסכום שההחזר עליו (שפיצר) שווה להחזר המרבי", value: res.maxMortgage, unit: "ILS" });
      }
    }
  }

  if (target !== null && target.gt(0) && termsOk) {
    const pmt = monthlyPayment(target, rate!, years!);
    res.targetMonthlyPayment = pmt;
    if (cap !== null) {
      res.requiredIncome = pmt.div(cap).plus(obligations);
      steps.push({ label: "הכנסה נדרשת למשכנתה המבוקשת", formula: "החזר חודשי ÷ תקרת ההחזר + התחייבויות", value: res.requiredIncome, unit: "ILS" });
      if (income !== null) res.incomeShortfall = res.requiredIncome.gt(income) ? res.requiredIncome.minus(income) : ZERO;
    }
  }

  res.status = statusFrom(issues);
  return res;
}
