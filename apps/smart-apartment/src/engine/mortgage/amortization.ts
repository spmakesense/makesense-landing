import { d, maybe, ONE, ZERO, type Dec, type NumLike } from "../money";
import type { Issue } from "../types";

export const MAX_REASONABLE_ANNUAL_RATE = "0.25";

export function validateLoanTerms(annualRate: Dec | null, years: Dec | null): Issue[] {
  const issues: Issue[] = [];
  if (annualRate === null) issues.push({ code: "missing_rate", severity: "error", field: "annualRate", message: "יש להזין ריבית שנתית." });
  else if (annualRate.isNegative() || annualRate.gt(MAX_REASONABLE_ANNUAL_RATE))
    issues.push({ code: "invalid_rate", severity: "error", field: "annualRate", message: "הריבית חייבת להיות בין 0% ל-25%." });
  if (years === null) issues.push({ code: "missing_years", severity: "error", field: "years", message: "יש לבחור תקופת משכנתה." });
  else if (!years.isInteger() || years.lt(1) || years.gt(40))
    issues.push({ code: "invalid_years", severity: "error", field: "years", message: "תקופת המשכנתה חייבת להיות בין 1 ל-40 שנים שלמות." });
  return issues;
}

/**
 * Standard amortization (Spitzer) payment. annualRate is a decimal fraction.
 *   r = annualRate / 12, n = years · 12
 *   pmt = P·r / (1 − (1 + r)^(−n));   r = 0 → P / n
 */
export function monthlyPayment(principal: NumLike, annualRate: NumLike, years: NumLike): Dec {
  const P = d(principal);
  const r = d(annualRate).div(12);
  const n = d(years).times(12);
  if (P.isZero()) return ZERO;
  if (r.isZero()) return P.div(n);
  return P.times(r).div(ONE.minus(ONE.plus(r).pow(n.neg())));
}

/** Mode D: maximum principal for a given monthly payment.  P = pmt·(1 − (1+r)^(−n)) / r */
export function maxPrincipalForPayment(payment: NumLike, annualRate: NumLike, years: NumLike): Dec {
  const pmt = d(payment);
  const r = d(annualRate).div(12);
  const n = d(years).times(12);
  if (pmt.lte(0)) return ZERO;
  if (r.isZero()) return pmt.times(n);
  return pmt.times(ONE.minus(ONE.plus(r).pow(n.neg()))).div(r);
}

export interface LoanSummary {
  principal: Dec;
  annualRate: Dec;
  years: Dec;
  monthlyPayment: Dec;
  totalRepayment: Dec;
  totalInterest: Dec;
}

/** Mode C: loan amount + rate + term → repayment summary. */
export function loanSummary(principal: NumLike, annualRate: NumLike, years: NumLike): LoanSummary {
  const pmt = monthlyPayment(principal, annualRate, years);
  const total = pmt.times(d(years).times(12));
  return {
    principal: d(principal),
    annualRate: d(annualRate),
    years: d(years),
    monthlyPayment: pmt,
    totalRepayment: total,
    totalInterest: total.minus(principal),
  };
}

export interface SensitivityCell {
  annualRate: Dec;
  years: number;
  monthlyPayment: Dec;
  /** null when no budget was entered. */
  exceedsBudget: boolean | null;
}

/** Illustrative repayment matrix (rates × terms). Rates are editable assumptions, not offers. */
export function sensitivityMatrix(
  principal: NumLike,
  rates: NumLike[],
  terms: number[],
  maxMonthlyPayment?: NumLike | null,
): SensitivityCell[][] {
  const budget = maybe(maxMonthlyPayment ?? null);
  return rates.map((rate) =>
    terms.map((years) => {
      const pmt = monthlyPayment(principal, rate, years);
      return { annualRate: d(rate), years, monthlyPayment: pmt, exceedsBudget: budget === null ? null : pmt.gt(budget) };
    }),
  );
}

export const ILLUSTRATIVE_RATES = ["0.035", "0.04", "0.045", "0.05", "0.055", "0.06"];
export const STANDARD_TERMS = [15, 20, 25, 30];
