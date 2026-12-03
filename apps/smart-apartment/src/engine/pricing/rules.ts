import type { VerificationStatus } from "../types";

export type ParkingMethod =
  | { method: "equivalentSqm"; sqmPerSpace: string }
  /** Fixed price per space, added to the final price. Must state its VAT status. */
  | { method: "fixedPrice"; pricePerSpace: string; vatIncluded: boolean };

export interface PricingRule {
  id: string;
  version: string;
  /** Housing program the rule was taken from. */
  program: HousingProgramId;
  label: string;
  effectiveDate: string | null;
  sourceLabel: string;
  sourceUrl: string | null;
  verifiedAt: string | null;
  verificationStatus: VerificationStatus;
  coefficients: {
    main: string;
    balcony: string;
    /** Balcony area up to this threshold uses `balcony`. */
    balconyThreshold: string;
    /** Coefficient for balcony area above the threshold. null = no verified rule → incomplete. */
    balconyExcess: string | null;
    /** null = no verified rule → any garden area makes the calculation incomplete. */
    garden: string | null;
    storage: string;
    parking: ParkingMethod;
  };
  /** Decimal fractions / ILS, all VAT-inclusive. */
  discountRate: string;
  discountCap: string;
  vatRate: string;
}

export type HousingProgramId = "mechir_matara" | "dira_behanacha" | "mechir_lamishtaken" | "mechir_mufchat" | "other";

export const HOUSING_PROGRAMS: { id: HousingProgramId; label: string }[] = [
  { id: "dira_behanacha", label: "דירה בהנחה" },
  { id: "mechir_matara", label: "מחיר מטרה" },
  { id: "mechir_lamishtaken", label: "מחיר למשתכן" },
  { id: "mechir_mufchat", label: "מחיר מופחת" },
  { id: "other", label: "תוכנית אחרת" },
];

/**
 * Reference rule demonstrated in the two supplied Price Target 3.0 images.
 * NOT verified against tender documents. Must not be treated as universal.
 */
export const PRICE_TARGET_3_REFERENCE_V1: PricingRule = {
  id: "price-target-3.0-reference",
  version: "1.0.0-reference",
  program: "mechir_matara",
  label: "מחיר מטרה 3.0 — כלל ייחוס",
  effectiveDate: null,
  sourceLabel: "דוגמאות החישוב שסופקו (הגרלות 2628, 2685). לא אומת מול מסמכי המכרז.",
  sourceUrl: null,
  verifiedAt: null,
  verificationStatus: "unverified",
  coefficients: {
    main: "1",
    balcony: "0.3",
    balconyThreshold: "30",
    balconyExcess: null,
    garden: null,
    storage: "0.4",
    parking: { method: "equivalentSqm", sqmPerSpace: "2" },
  },
  discountRate: "0.25",
  discountCap: "500000",
  vatRate: "0.18",
};

export const PRICING_RULES: PricingRule[] = [PRICE_TARGET_3_REFERENCE_V1];
