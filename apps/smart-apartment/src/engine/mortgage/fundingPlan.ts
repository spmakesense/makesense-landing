import { d, max, maybe, min, sum, ZERO, type Dec, type NumLike } from "../money";
import { statusFrom, type CalcStatus, type Issue, type Step } from "../types";
import { equityRequirement, maxPriceForEquity, type EquityRule } from "./equityRule";
import { maxPrincipalForPayment, monthlyPayment, STANDARD_TERMS, validateLoanTerms } from "./amortization";

export interface Grant {
  id: string;
  label: string;
  amount: NumLike | null;
  /** Only verified grants are deducted from the required mortgage. */
  verified: boolean;
}

export interface FundingPlanInput {
  /** Effective VAT-inclusive purchase price. */
  purchasePrice: NumLike | null;
  /** Currently available liquid equity. */
  availableEquity: NumLike | null;
  /** Future / unverified funds. Shown separately, never counted in the purchase equity. */
  additionalExpectedEquity?: NumLike | null;
  additionalEquityDate?: string | null;
  grants?: Grant[];
  acquisitionExpenses: NumLike | null;
  financialReserve: NumLike | null;
  monthlyNetIncome?: NumLike | null;
  existingMonthlyObligations?: NumLike | null;
  desiredMonthlyPayment?: NumLike | null;
  maxMonthlyPayment?: NumLike | null;
  annualRate: NumLike | null;
  years: NumLike | null;
  marketValue?: NumLike | null;
  /**
   * Illustrative maximum financing ratio (fraction). null = no financing ratio applied.
   * NOT a verified regulatory rule; results always require bank/advisor verification.
   */
  assumedMaxFinancingRatio?: NumLike | null;
  /** Tiered minimum-equity rule. When given it replaces assumedMaxFinancingRatio. */
  equityRule?: EquityRule | null;
  terms?: number[];
}

export interface TermPayment {
  years: number;
  monthlyPayment: Dec;
  totalRepayment: Dec;
  totalInterest: Dec;
  exceedsMax: boolean | null;
  exceedsDesired: boolean | null;
}

export type AffordabilityConstraint = "monthlyPayment" | "equity";

export interface FundingPlanResult {
  status: CalcStatus;
  issues: Issue[];
  steps: Step[];
  purchasePrice: Dec | null;
  availableEquityForPurchase: Dec | null;
  /** Expenses + reserve exceeding available equity. */
  fundingGap: Dec | null;
  eligibleGrant: Dec;
  excludedGrants: { label: string; amount: Dec | null; reason: string }[];
  requiredMortgage: Dec | null;
  /** Equity left over when equity + grant exceed the price. */
  surplusEquity: Dec | null;
  /** Equity the illustrative financing ratio requires (purchase price × (1 − ratio)). */
  requiredEquity: Dec | null;
  /** Missing equity vs. the illustrative financing ratio. */
  equityShortfall: Dec | null;
  /** Maximum mortgage under the financing rule: price − required equity. */
  maxMortgageByRule: Dec | null;
  /** The tier of the equity rule that applies to this price. */
  equityTierLabel: string | null;
  loanToPrice: Dec | null;
  loanToMarketValue: Dec | null;
  monthlyPayment: Dec | null;
  totalRepayment: Dec | null;
  totalInterest: Dec | null;
  paymentToIncome: Dec | null;
  paymentPlusObligationsToIncome: Dec | null;
  termPayments: TermPayment[];
  maxAffordableMortgage: Dec | null;
  maxAffordablePrice: Dec | null;
  maxAffordablePriceConstraint: AffordabilityConstraint | null;
  remainingReserve: Dec | null;
  futureEquity: Dec | null;
  financingVerification: "requires_verification";
  financingVerificationMessage: string;
  excludedCosts: string[];
}

export const FINANCING_VERIFICATION_MESSAGE = "נדרשת בדיקת זכאות למימון מול היועץ והבנק.";

export const EXCLUDED_FROM_REPAYMENT = [
  "ביטוח חיים וביטוח מבנה",
  "עמלות פתיחת תיק ושמאות",
  "הצמדה למדד המחירים לצרכן במסלולים צמודים",
  "שינויי ריבית במסלולים בריבית משתנה",
  "הפרשי הצמדה למדד תשומות הבנייה בתקופת הבנייה",
  "הוצאות משפטיות ומס רכישה (אם חל)",
];

function nonNeg(v: NumLike | null | undefined, field: string, label: string, issues: Issue[], required: boolean): Dec | null {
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
}

/**
 * Funding plan (CALCULATIONS.md §3):
 *   availableEquityForPurchase = max(0, equity − acquisitionExpenses − reserve)
 *   requiredMortgage = max(0, price − availableEquityForPurchase − eligibleVerifiedGrant)
 * Affordability (household) is kept separate from regulatory/bank eligibility,
 * which is always reported as requiring verification.
 */
export function calculateFundingPlan(input: FundingPlanInput): FundingPlanResult {
  const issues: Issue[] = [];
  const steps: Step[] = [];
  const price = nonNeg(input.purchasePrice, "purchasePrice", "מחיר רכישה", issues, true);
  if (price !== null && price.isZero())
    issues.push({ code: "invalid_purchasePrice", severity: "error", field: "purchasePrice", message: "מחיר הרכישה חייב להיות גדול מ-0." });
  const equity = nonNeg(input.availableEquity, "availableEquity", "הון עצמי זמין", issues, true);
  const expenses = nonNeg(input.acquisitionExpenses, "acquisitionExpenses", "הוצאות רכישה", issues, true);
  const reserve = nonNeg(input.financialReserve, "financialReserve", "כרית ביטחון", issues, true);
  const income = nonNeg(input.monthlyNetIncome, "monthlyNetIncome", "הכנסה חודשית נטו", issues, false);
  const obligations = nonNeg(input.existingMonthlyObligations, "existingMonthlyObligations", "החזרי הלוואות קיימים", issues, false);
  const desired = nonNeg(input.desiredMonthlyPayment, "desiredMonthlyPayment", "החזר חודשי רצוי", issues, false);
  const maxPmt = nonNeg(input.maxMonthlyPayment, "maxMonthlyPayment", "החזר חודשי מרבי", issues, false);
  const marketValue = nonNeg(input.marketValue, "marketValue", "שווי שוק", issues, false);
  const futureEquity = nonNeg(input.additionalExpectedEquity, "additionalExpectedEquity", "הון עצמי עתידי", issues, false);
  const rate = maybe(input.annualRate ?? null);
  const years = maybe(input.years ?? null);
  issues.push(...validateLoanTerms(rate, years));

  let ratio: Dec | null = maybe(input.assumedMaxFinancingRatio ?? null);
  if (ratio !== null && (ratio.lte(0) || ratio.gt(1))) {
    issues.push({ code: "invalid_financing_ratio", severity: "error", field: "assumedMaxFinancingRatio", message: "שיעור המימון חייב להיות בין 1% ל-100%." });
    ratio = null;
  }

  // Grants: verified only, de-duplicated by id.
  const seen = new Set<string>();
  const eligible: Dec[] = [];
  const excludedGrants: FundingPlanResult["excludedGrants"] = [];
  for (const g of input.grants ?? []) {
    const amt = maybe(g.amount);
    if (seen.has(g.id)) {
      excludedGrants.push({ label: g.label, amount: amt, reason: "המענק כבר נספר" });
      continue;
    }
    seen.add(g.id);
    if (amt === null || amt.isZero()) continue;
    if (amt.isNegative()) {
      issues.push({ code: "invalid_grant", severity: "error", field: "grants", message: "סכום מענק לא יכול להיות שלילי." });
      continue;
    }
    if (!g.verified) {
      excludedGrants.push({ label: g.label, amount: amt, reason: "המענק לא אומת ולכן לא קוזז מהמשכנתה" });
      continue;
    }
    eligible.push(amt);
  }
  const eligibleGrant = sum(eligible);

  const base: FundingPlanResult = {
    status: "incomplete",
    issues,
    steps,
    purchasePrice: price,
    availableEquityForPurchase: null,
    fundingGap: null,
    eligibleGrant,
    excludedGrants,
    requiredMortgage: null,
    surplusEquity: null,
    requiredEquity: null,
    equityShortfall: null,
    maxMortgageByRule: null,
    equityTierLabel: null,
    loanToPrice: null,
    loanToMarketValue: null,
    monthlyPayment: null,
    totalRepayment: null,
    totalInterest: null,
    paymentToIncome: null,
    paymentPlusObligationsToIncome: null,
    termPayments: [],
    maxAffordableMortgage: null,
    maxAffordablePrice: null,
    maxAffordablePriceConstraint: null,
    remainingReserve: null,
    futureEquity,
    financingVerification: "requires_verification",
    financingVerificationMessage: FINANCING_VERIFICATION_MESSAGE,
    excludedCosts: EXCLUDED_FROM_REPAYMENT,
  };

  if (equity === null || expenses === null || reserve === null) {
    base.status = statusFrom(issues);
    return base;
  }

  const committed = expenses.plus(reserve);
  const availableEquityForPurchase = max(ZERO, equity.minus(committed));
  const fundingGap = committed.gt(equity) ? committed.minus(equity) : ZERO;
  if (fundingGap.gt(0)) {
    issues.push({
      code: "funding_gap",
      severity: "warning",
      message: "הוצאות הרכישה וכרית הביטחון גבוהות מההון העצמי הזמין. נוצר פער מימון שיש להשלים.",
    });
  }
  steps.push({
    label: "הון עצמי זמין לרכישה",
    formula: "הון עצמי − הוצאות רכישה − כרית ביטחון",
    value: availableEquityForPurchase,
    unit: "ILS",
  });

  const res: FundingPlanResult = { ...base, availableEquityForPurchase, fundingGap };

  // Affordability: Mode D (max mortgage from max payment) and Mode A (max purchase price).
  const capacityPayment = maxPmt ?? desired;
  const termsOk = rate !== null && years !== null && validateLoanTerms(rate, years).length === 0;
  if (capacityPayment !== null && termsOk) {
    const maxMortgage = maxPrincipalForPayment(capacityPayment, rate!, years!);
    res.maxAffordableMortgage = maxMortgage;
    const byPayment = maxMortgage.plus(availableEquityForPurchase).plus(eligibleGrant);
    const rule = input.equityRule ?? null;
    const byRule = rule ? maxPriceForEquity(availableEquityForPurchase.plus(eligibleGrant), rule) : null;
    if (rule) {
      if (byRule !== null && byRule.lt(byPayment)) {
        res.maxAffordablePrice = byRule;
        res.maxAffordablePriceConstraint = "equity";
      } else if (byRule === null) {
        res.maxAffordablePrice = ZERO;
        res.maxAffordablePriceConstraint = "equity";
      } else {
        res.maxAffordablePrice = byPayment;
        res.maxAffordablePriceConstraint = "monthlyPayment";
      }
    } else if (ratio !== null && ratio.lt(1)) {
      const byEquity = availableEquityForPurchase.plus(eligibleGrant).div(ONE_MINUS(ratio));
      res.maxAffordablePrice = min(byPayment, byEquity);
      res.maxAffordablePriceConstraint = byEquity.lt(byPayment) ? "equity" : "monthlyPayment";
    } else {
      res.maxAffordablePrice = byPayment;
      res.maxAffordablePriceConstraint = "monthlyPayment";
    }
  }

  if (price === null || price.isZero()) {
    res.status = statusFrom(issues);
    return res;
  }

  // Mode B: required mortgage / equity for a given price.
  const requiredMortgage = max(ZERO, price.minus(availableEquityForPurchase).minus(eligibleGrant));
  const surplusEquity = max(ZERO, availableEquityForPurchase.plus(eligibleGrant).minus(price));
  steps.push({
    label: "משכנתה נדרשת",
    formula: "מחיר רכישה − הון עצמי זמין לרכישה − מענק מאומת",
    value: requiredMortgage,
    unit: "ILS",
  });
  res.requiredMortgage = requiredMortgage;
  res.surplusEquity = surplusEquity;
  res.loanToPrice = requiredMortgage.div(price);
  if (marketValue !== null && marketValue.gt(0)) res.loanToMarketValue = requiredMortgage.div(marketValue);
  res.remainingReserve = reserve.plus(surplusEquity);

  const req = input.equityRule ? equityRequirement(price, input.equityRule) : null;
  if (req) {
    res.requiredEquity = req.requiredEquity;
    res.maxMortgageByRule = req.maxMortgage;
    res.equityTierLabel = req.tierLabel;
    res.equityShortfall = max(ZERO, req.requiredEquity.minus(availableEquityForPurchase.plus(eligibleGrant)));
    steps.push({
      label: "הון עצמי נדרש לפי מדרגות המימון",
      formula: req.tierLabel,
      value: req.requiredEquity,
      unit: "ILS",
    });
    steps.push({ label: "משכנתה מרבית לפי המדרגות", formula: "מחיר רכישה − הון עצמי נדרש", value: req.maxMortgage, unit: "ILS" });
  } else if (ratio !== null) {
    const requiredEquity = price.times(ONE_MINUS(ratio));
    res.requiredEquity = requiredEquity;
    res.equityShortfall = max(ZERO, requiredEquity.minus(availableEquityForPurchase.plus(eligibleGrant)));
    res.maxMortgageByRule = price.minus(requiredEquity);
    steps.push({
      label: "הון עצמי נדרש לפי הנחת שיעור המימון",
      formula: "מחיר רכישה × (1 − שיעור מימון)",
      value: requiredEquity,
      unit: "ILS",
    });
  }

  if (termsOk) {
    const pmt = monthlyPayment(requiredMortgage, rate!, years!);
    const n = years!.times(12);
    res.monthlyPayment = pmt;
    res.totalRepayment = pmt.times(n);
    res.totalInterest = pmt.times(n).minus(requiredMortgage);
    if (income !== null && income.gt(0)) {
      res.paymentToIncome = pmt.div(income);
      res.paymentPlusObligationsToIncome = pmt.plus(obligations ?? ZERO).div(income);
    }
    res.termPayments = (input.terms ?? STANDARD_TERMS).map((t) => {
      const p = monthlyPayment(requiredMortgage, rate!, t);
      const total = p.times(t * 12);
      return {
        years: t,
        monthlyPayment: p,
        totalRepayment: total,
        totalInterest: total.minus(requiredMortgage),
        exceedsMax: maxPmt === null ? null : p.gt(maxPmt),
        exceedsDesired: desired === null ? null : p.gt(desired),
      };
    });
  }

  res.status = statusFrom(issues);
  return res;
}

function ONE_MINUS(x: Dec): Dec {
  return d(1).minus(x);
}
