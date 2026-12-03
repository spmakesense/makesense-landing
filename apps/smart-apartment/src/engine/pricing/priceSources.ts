import { maybe, type Dec } from "../money";
import { toGrossPrice } from "../vat";
import type { Issue, PriceInput, VerificationStatus } from "../types";

export type PriceSourceKind =
  | "calculated"
  | "official_g4"
  | "advisor_confirmed"
  | "contract_confirmed"
  | "market_estimate"
  | "appraisal";

export const PRICE_SOURCE_LABELS: Record<PriceSourceKind, string> = {
  calculated: "מחיר מחושב (הערכה)",
  official_g4: "מחיר רשמי (טופס ג׳4)",
  advisor_confirmed: "מחיר שאושר על ידי היועץ",
  contract_confirmed: "מחיר לפי חוזה",
  market_estimate: "שווי שוק משוער",
  appraisal: "שווי לפי שמאי",
};

export interface PriceRecord {
  kind: PriceSourceKind;
  price: PriceInput;
  verification: VerificationStatus;
  sourceDate?: string | null;
  ruleVersion?: string | null;
}

export interface EffectivePrice {
  kind: PriceSourceKind | null;
  /** VAT-inclusive. Official/contract prices are used as-is: no discount is ever re-applied. */
  amount: Dec | null;
  issues: Issue[];
}

/**
 * Resolves the purchase price used for financial analysis.
 * Purchase-price sources only (market value / appraisal are never purchase prices).
 * An official price is NEVER passed through the discount formula (prevents double discount)
 * and is grossed-up at most once according to its VAT status (prevents double VAT).
 */
export function resolveEffectivePrice(
  records: PriceRecord[],
  selected: PriceSourceKind | null,
  vatRate: Dec | null,
): EffectivePrice {
  const purchaseKinds: PriceSourceKind[] = ["contract_confirmed", "advisor_confirmed", "official_g4", "calculated"];
  if (selected === null) {
    // Automatic selection: highest-priority source that is usable. A source whose VAT status is
    // unknown is skipped (it requires verification) but its issue is still reported.
    const skipped: Issue[] = [];
    for (const k of purchaseKinds) {
      const rec = records.find((r) => r.kind === k && maybe(r.price.value) !== null);
      if (!rec) continue;
      const g = toGrossPrice(rec.price, vatRate, k);
      if (g.gross !== null) return { kind: k, amount: g.gross, issues: [...skipped, ...g.issues] };
      skipped.push(...g.issues);
    }
    return { kind: null, amount: null, issues: skipped };
  }
  const kind = selected;
  if (kind === "market_estimate" || kind === "appraisal") {
    return {
      kind,
      amount: null,
      issues: [{ code: "invalid_price_source", severity: "error", message: "שווי שוק או שמאות אינם מחיר רכישה." }],
    };
  }
  const rec = records.find((r) => r.kind === kind);
  if (!rec) return { kind, amount: null, issues: [] };
  const g = toGrossPrice(rec.price, vatRate, kind);
  return { kind, amount: g.gross, issues: g.issues };
}

export interface PriceDiscrepancy {
  difference: Dec;
  /** difference / official */
  ratio: Dec;
  significant: boolean;
}

/** Compares an estimated price with an official price (both VAT-inclusive). */
export function comparePrices(estimated: Dec | null, official: Dec | null, threshold = "0.01"): PriceDiscrepancy | null {
  if (estimated === null || official === null || official.isZero()) return null;
  const difference = official.minus(estimated);
  const ratio = difference.div(official);
  return { difference, ratio, significant: ratio.abs().gt(threshold) };
}
