import type { Dec } from "../money";
import type { FundingPlanResult } from "../mortgage/fundingPlan";

export type SuitabilityStatus = "suitable" | "stretch" | "not_suitable" | "insufficient_data";

export const SUITABILITY_LABELS: Record<SuitabilityStatus, string> = {
  suitable: "מתאימה",
  stretch: "מתאימה במאמץ",
  not_suitable: "לא מתאימה כרגע",
  insufficient_data: "חסרים נתונים",
};

export interface SuitabilityResult {
  status: SuitabilityStatus;
  /** Hebrew reasons, most important first. */
  reasons: string[];
}

/**
 * Financial suitability of one apartment for one household, from its funding plan.
 * Deterministic and explainable. It is an estimate: financing always requires bank/advisor verification.
 * - not_suitable: payment above the maximum, a funding gap (expenses + reserve > equity) or missing equity under the
 *   illustrative financing ratio.
 * - stretch: payment above the desired payment but within the maximum.
 * - insufficient_data: no price, no payment or no maximum payment to compare against.
 */
export function assessSuitability(plan: FundingPlanResult, maxPayment: Dec | null, desiredPayment: Dec | null): SuitabilityResult {
  const reasons: string[] = [];
  const pmt = plan.monthlyPayment;
  if (plan.purchasePrice === null) return { status: "insufficient_data", reasons: ["אין מחיר לדירה."] };
  if (pmt === null) return { status: "insufficient_data", reasons: ["אין מספיק נתונים לחישוב ההחזר החודשי."] };
  if (maxPayment === null) return { status: "insufficient_data", reasons: ["לא הוגדר החזר חודשי מרבי."] };

  let blocked = false;
  if (pmt.gt(maxPayment)) {
    blocked = true;
    reasons.push("ההחזר החודשי גבוה מההחזר המרבי.");
  }
  if (plan.fundingGap && plan.fundingGap.gt(0)) {
    blocked = true;
    reasons.push("ההון העצמי לא מכסה את הוצאות הרכישה וכרית הביטחון.");
  }
  if (plan.equityShortfall && plan.equityShortfall.gt(0)) {
    blocked = true;
    reasons.push("חסר הון עצמי לפי הנחת שיעור המימון.");
  }
  if (blocked) return { status: "not_suitable", reasons };
  if (desiredPayment !== null && pmt.gt(desiredPayment)) {
    return { status: "stretch", reasons: ["ההחזר מעל הרצוי אך בתוך המרבי."] };
  }
  return { status: "suitable", reasons: ["ההחזר וההון העצמי בתוך המסגרת שהוגדרה."] };
}
