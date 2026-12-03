import { d, maybe, ONE, type Dec } from "./money";
import type { Issue, PriceInput, VatStatus } from "./types";

/** VAT is stored as a decimal fraction (18% = 0.18). */
export const PROVISIONAL_VAT_RATE = "0.18";

export function validateVatRate(rate: Dec | null): Issue[] {
  if (rate === null) {
    return [{ code: "missing_vat_rate", severity: "error", field: "vatRate", message: "יש להזין שיעור מע״מ." }];
  }
  if (rate.isNegative() || rate.gte(1)) {
    return [
      {
        code: "invalid_vat_rate",
        severity: "error",
        field: "vatRate",
        message: "שיעור המע״מ אינו תקין. יש להזין אחוז בין 0 ל-100 (למשל 18).",
      },
    ];
  }
  return [];
}

export function netToGross(net: Dec, vatRate: Dec): Dec {
  return net.times(ONE.plus(vatRate));
}

export function grossToNet(gross: Dec, vatRate: Dec): Dec {
  return gross.div(ONE.plus(vatRate));
}

export interface GrossPriceResult {
  /** VAT-inclusive amount, or null when it cannot be determined safely. */
  gross: Dec | null;
  /** The status of the returned value. Always "includes" when gross is not null. */
  vatStatus: VatStatus;
  issues: Issue[];
}

/**
 * Converts a price with a tracked VAT status to its VAT-inclusive value.
 * - includes → returned unchanged (prevents double VAT)
 * - excludes → multiplied once by (1 + vatRate)
 * - unknown  → not converted; requires verification
 */
export function toGrossPrice(price: PriceInput, vatRate: Dec | null, field = "price"): GrossPriceResult {
  const value = maybe(price.value);
  if (value === null) {
    return { gross: null, vatStatus: price.vatStatus, issues: [] };
  }
  if (value.isNegative()) {
    return {
      gross: null,
      vatStatus: price.vatStatus,
      issues: [{ code: "invalid_negative_price", severity: "error", field, message: "מחיר לא יכול להיות שלילי." }],
    };
  }
  if (price.vatStatus === "includes") return { gross: value, vatStatus: "includes", issues: [] };
  if (price.vatStatus === "unknown") {
    return {
      gross: null,
      vatStatus: "unknown",
      issues: [
        {
          code: "vat_status_unknown",
          severity: "error",
          field,
          message: "לא ידוע אם המחיר כולל מע״מ. יש לאמת את המחיר לפני שימוש בו בחישובים.",
        },
      ],
    };
  }
  const vatIssues = validateVatRate(vatRate);
  if (vatIssues.length || vatRate === null) return { gross: null, vatStatus: "excludes", issues: vatIssues };
  return { gross: netToGross(value, vatRate), vatStatus: "includes", issues: [] };
}

/** Percent (e.g. 18) entered in the UI → fraction (0.18). Returns null for empty input. */
export function percentToFraction(p: Dec | number | string | null | undefined): Dec | null {
  const v = maybe(p);
  return v === null ? null : v.div(100);
}

export { d };
