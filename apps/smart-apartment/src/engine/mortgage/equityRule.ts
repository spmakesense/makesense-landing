import { d, maybe, type Dec, type NumLike } from "../money";

/**
 * Minimum equity by purchase-price tier. A tier applies to prices up to and including `upTo`
 * (null = no upper bound). Either a fixed amount or a share of the price.
 * Maximum mortgage = price − required equity.
 */
export interface EquityTier {
  upTo: NumLike | null;
  fixedEquity?: NumLike;
  equityRatio?: NumLike;
  label: string;
}

export interface EquityRule {
  id: string;
  label: string;
  tiers: EquityTier[];
  /** Who supplied the rule and when. Results still require a bank eligibility check. */
  source: string;
  verificationStatus: "advisor_provided" | "verified" | "unverified";
}

/** Lottery-winner tiers supplied by the advisor (2026-12-19). See CALCULATIONS.md §13. */
export const LOTTERY_EQUITY_RULE: EquityRule = {
  id: "lottery-tiers-2026-12",
  label: "מדרגות לזוכי הגרלה",
  tiers: [
    { upTo: 1_675_000, fixedEquity: 100_000, label: "עד 1,675,000 ₪: הון עצמי 100,000 ₪" },
    { upTo: 2_100_000, equityRatio: "0.10", label: "עד 2,100,000 ₪: הון עצמי 10%" },
    { upTo: null, equityRatio: "0.25", label: "מעל 2,100,000 ₪: הון עצמי 25%" },
  ],
  source: "היועץ, דצמבר 2026",
  verificationStatus: "advisor_provided",
};

export interface EquityRequirement {
  tierIndex: number;
  tierLabel: string;
  requiredEquity: Dec;
  maxMortgage: Dec;
}

/** Required equity and maximum mortgage for a price under a tiered rule. null for a missing or non-positive price. */
export function equityRequirement(price: NumLike | null, rule: EquityRule): EquityRequirement | null {
  const p = maybe(price);
  if (p === null || p.lte(0)) return null;
  const i = rule.tiers.findIndex((t) => t.upTo === null || p.lte(d(t.upTo)));
  const tier = rule.tiers[i === -1 ? rule.tiers.length - 1 : i]!;
  const required = tier.fixedEquity !== undefined ? d(tier.fixedEquity) : p.times(d(tier.equityRatio ?? 0));
  const capped = required.gt(p) ? p : required;
  return { tierIndex: i, tierLabel: tier.label, requiredEquity: capped, maxMortgage: p.minus(capped) };
}

/**
 * Highest price whose required equity is covered by `equity`. Because tiers jump, this is the
 * best price over all tiers the equity reaches. null when no price is reachable (or unbounded).
 */
export function maxPriceForEquity(equity: NumLike | null, rule: EquityRule): Dec | null {
  const e = maybe(equity);
  if (e === null || e.isNegative()) return null;
  let best: Dec | null = null;
  let lower = d(0);
  for (const t of rule.tiers) {
    const upper = t.upTo === null ? null : d(t.upTo);
    let candidate: Dec | null = null;
    if (t.fixedEquity !== undefined) {
      if (e.gte(d(t.fixedEquity)) && upper !== null) candidate = upper;
    } else if (t.equityRatio !== undefined && d(t.equityRatio).gt(0)) {
      const byRatio = e.div(d(t.equityRatio));
      if (byRatio.gt(lower)) candidate = upper !== null && byRatio.gt(upper) ? upper : byRatio;
    }
    if (candidate !== null && (best === null || candidate.gt(best))) best = candidate;
    if (upper !== null) lower = upper;
  }
  return best;
}
