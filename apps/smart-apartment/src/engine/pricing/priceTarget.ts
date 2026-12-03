import { d, max, maybe, min, ONE, roundShekel, ZERO, type Dec, type NumLike } from "../money";
import { toGrossPrice, validateVatRate } from "../vat";
import { statusFrom, type CalcStatus, type Issue, type PriceInput, type Step } from "../types";
import type { PricingRule } from "./rules";

export interface ApartmentAreas {
  mainArea: NumLike | null;
  balconyArea: NumLike | null;
  gardenArea: NumLike | null;
  storageArea: NumLike | null;
  parkingCount: NumLike | null;
}

export interface PriceTargetInput {
  rule: PricingRule;
  /** Prices per sqm with tracked VAT status. The UI enters them EXCLUDING VAT. */
  basePricePerSqm: PriceInput;
  updatedPricePerSqm: PriceInput;
  /** Overrides (fractions / ILS). Fall back to the rule. */
  vatRate?: NumLike | null;
  discountRate?: NumLike | null;
  discountCap?: NumLike | null;
  apartment: ApartmentAreas;
}

export type BindingConstraint = "basePrice" | "discountRate" | "discountCap";

export interface PriceTargetResult {
  status: CalcStatus;
  issues: Issue[];
  steps: Step[];
  ruleId: string;
  ruleVersion: string;
  vatRate: Dec | null;
  discountRate: Dec | null;
  discountCap: Dec | null;
  grossBasePricePerSqm: Dec | null;
  grossUpdatedPricePerSqm: Dec | null;
  weightedArea: Dec | null;
  weightedAreaParts: { main: Dec; balcony: Dec; garden: Dec; storage: Dec; parking: Dec } | null;
  basePrice: Dec | null;
  updatedPrice: Dec | null;
  discountedBasePrice: Dec | null;
  updatedMinusCap: Dec | null;
  adjustedPrice: Dec | null;
  /** Fixed parking price added after the formula (only for fixedPrice parking rules). */
  parkingAddition: Dec | null;
  /** Full precision, VAT-inclusive. */
  finalPrice: Dec | null;
  finalPriceRounded: Dec | null;
  bindingConstraint: BindingConstraint | null;
  bindingExplanation: string | null;
}

function err(code: string, message: string, field?: string): Issue {
  return { code, severity: "error", message, field };
}

function readArea(v: NumLike | null, field: string, label: string, issues: Issue[]): Dec | null {
  const x = maybe(v);
  if (x === null) {
    issues.push(err(`missing_${field}`, `${label} לא הוזן.`, field));
    return null;
  }
  if (x.isNegative()) {
    issues.push(err(`invalid_${field}`, `${label} לא יכול להיות שלילי.`, field));
    return null;
  }
  return x;
}

/**
 * Price Target 3.0 reference method (CALCULATIONS.md §2):
 *   weightedArea = main·c_main + min(balcony, T)·c_balcony + storage·c_storage + parking·sqmPerSpace
 *   basePrice    = weightedArea · grossBase
 *   updatedPrice = weightedArea · grossUpdated
 *   adjusted     = max(basePrice·(1−discount), updatedPrice − cap)
 *   final        = min(basePrice, adjusted)
 */
export function calculatePriceTarget(input: PriceTargetInput): PriceTargetResult {
  const { rule } = input;
  const issues: Issue[] = [];
  const steps: Step[] = [];
  const c = rule.coefficients;

  const vatRate = input.vatRate != null && input.vatRate !== "" ? maybe(input.vatRate) : d(rule.vatRate);
  // Omitted → the rule's reference value. Passed but empty/null → missing (never a silent fallback).
  const discountRate = input.discountRate !== undefined ? maybe(input.discountRate) : d(rule.discountRate);
  const discountCap = input.discountCap !== undefined ? maybe(input.discountCap) : d(rule.discountCap);

  issues.push(...validateVatRate(vatRate));
  if (discountRate === null) issues.push(err("missing_discount_rate", "יש להזין אחוז הנחה.", "discountRate"));
  else if (discountRate.isNegative() || discountRate.gte(1))
    issues.push(err("invalid_discount_rate", "אחוז ההנחה חייב להיות בין 0 ל-100.", "discountRate"));
  if (discountCap === null) issues.push(err("missing_discount_cap", "יש להזין תקרת הנחה.", "discountCap"));
  else if (discountCap.isNegative())
    issues.push(err("invalid_discount_cap", "תקרת ההנחה לא יכולה להיות שלילית.", "discountCap"));

  const base = toGrossPrice(input.basePricePerSqm, vatRate, "basePricePerSqm");
  const upd = toGrossPrice(input.updatedPricePerSqm, vatRate, "updatedPricePerSqm");
  issues.push(...base.issues, ...upd.issues);
  if (maybe(input.basePricePerSqm.value) === null)
    issues.push(err("missing_base_price", "יש להזין מחיר בסיס למ״ר ללא מע״מ.", "basePricePerSqm"));
  if (maybe(input.updatedPricePerSqm.value) === null)
    issues.push(err("missing_updated_price", "יש להזין מחיר עדכני למ״ר ללא מע״מ.", "updatedPricePerSqm"));

  const a = input.apartment;
  const main = readArea(a.mainArea, "mainArea", "שטח הדירה העיקרי", issues);
  if (main !== null && main.isZero())
    issues.push(err("invalid_mainArea", "שטח הדירה העיקרי חייב להיות גדול מ-0.", "mainArea"));
  const balcony = readArea(a.balconyArea, "balconyArea", "שטח המרפסת", issues);
  const garden = readArea(a.gardenArea, "gardenArea", "שטח הגינה", issues);
  const storage = readArea(a.storageArea, "storageArea", "שטח המחסן", issues);
  const parking = readArea(a.parkingCount, "parkingCount", "מספר החניות", issues);
  if (parking !== null && !parking.isInteger())
    issues.push(err("invalid_parkingCount", "מספר החניות חייב להיות מספר שלם.", "parkingCount"));

  const threshold = d(c.balconyThreshold);
  if (balcony !== null && balcony.gt(threshold) && c.balconyExcess === null) {
    issues.push(
      err(
        "unsupported_balcony_excess",
        `שטח המרפסת עולה על ${threshold.toString()} מ״ר. אין כלל מאומת לתמחור השטח העודף, ולכן החישוב אינו שלם.`,
        "balconyArea",
      ),
    );
  }
  if (garden !== null && garden.gt(0) && c.garden === null) {
    issues.push(
      err(
        "unsupported_garden",
        "לדירה יש שטח גינה, ואין מקדם מאומת לתמחור גינה בכלל זה. החישוב אינו שלם.",
        "gardenArea",
      ),
    );
  }

  const result: PriceTargetResult = {
    status: "incomplete",
    issues,
    steps,
    ruleId: rule.id,
    ruleVersion: rule.version,
    vatRate,
    discountRate,
    discountCap,
    grossBasePricePerSqm: base.gross,
    grossUpdatedPricePerSqm: upd.gross,
    weightedArea: null,
    weightedAreaParts: null,
    basePrice: null,
    updatedPrice: null,
    discountedBasePrice: null,
    updatedMinusCap: null,
    adjustedPrice: null,
    parkingAddition: null,
    finalPrice: null,
    finalPriceRounded: null,
    bindingConstraint: null,
    bindingExplanation: null,
  };

  if (issues.some((i) => i.severity === "error")) {
    result.status = statusFrom(issues);
    return result;
  }

  // All values are non-null past this point.
  const mainPart = main!.times(c.main);
  const balconyWithin = min(balcony!, threshold);
  const balconyPart = balconyWithin
    .times(c.balcony)
    .plus(c.balconyExcess !== null ? max(ZERO, balcony!.minus(threshold)).times(c.balconyExcess) : ZERO);
  const gardenPart = c.garden !== null ? garden!.times(c.garden) : ZERO;
  const storagePart = storage!.times(c.storage);
  const parkingPart = c.parking.method === "equivalentSqm" ? parking!.times(c.parking.sqmPerSpace) : ZERO;
  const weightedArea = mainPart.plus(balconyPart).plus(gardenPart).plus(storagePart).plus(parkingPart);

  const grossBase = base.gross!;
  const grossUpd = upd.gross!;
  const basePrice = weightedArea.times(grossBase);
  const updatedPrice = weightedArea.times(grossUpd);
  const discountedBasePrice = basePrice.times(ONE.minus(discountRate!));
  const updatedMinusCap = updatedPrice.minus(discountCap!);
  const adjustedPrice = max(discountedBasePrice, updatedMinusCap);
  const formulaPrice = min(basePrice, adjustedPrice);

  let parkingAddition: Dec | null = null;
  if (c.parking.method === "fixedPrice") {
    const p = d(c.parking.pricePerSpace).times(parking!);
    parkingAddition = c.parking.vatIncluded ? p : p.times(ONE.plus(vatRate!));
  }
  const finalPrice = parkingAddition ? formulaPrice.plus(parkingAddition) : formulaPrice;

  let binding: BindingConstraint;
  let explanation: string;
  if (basePrice.lte(adjustedPrice)) {
    binding = "basePrice";
    explanation =
      "מחיר הבסיס נמוך מהמחיר שמתקבל אחרי ההנחה ותקרת ההנחה. לכן המחיר הסופי הוא מחיר הבסיס המלא, ואין הנחה נוספת.";
  } else if (updatedMinusCap.gt(discountedBasePrice)) {
    binding = "discountCap";
    explanation = `תקרת ההנחה קבעה את המחיר: המחיר המעודכן פחות התקרה גבוה ממחיר הבסיס אחרי הנחה של ${discountRate!
      .times(100)
      .toString()}%. לכן ההנחה בפועל קטנה מהאחוז המלא.`;
  } else {
    binding = "discountRate";
    explanation = `אחוז ההנחה קבע את המחיר: הנחה של ${discountRate!
      .times(100)
      .toString()}% ממחיר הבסיס, כי הסכום הזה גבוה מהמחיר המעודכן פחות תקרת ההנחה.`;
  }

  steps.push(
    {
      label: "שטח משוקלל",
      formula: `${main!.toString()}×${c.main} + min(${balcony!.toString()}, ${threshold.toString()})×${c.balcony} + ${storage!.toString()}×${c.storage}${
        c.parking.method === "equivalentSqm" ? ` + ${parking!.toString()}×${c.parking.sqmPerSpace}` : ""
      }`,
      value: weightedArea,
      unit: "sqm",
    },
    { label: "מחיר בסיס למ״ר כולל מע״מ", value: grossBase, unit: "ILS" },
    { label: "מחיר עדכני למ״ר כולל מע״מ", value: grossUpd, unit: "ILS" },
    { label: "מחיר בסיס לדירה", formula: "שטח משוקלל × מחיר בסיס למ״ר", value: basePrice, unit: "ILS" },
    { label: "מחיר עדכני לדירה (ייחוס)", formula: "שטח משוקלל × מחיר עדכני למ״ר", value: updatedPrice, unit: "ILS" },
    { label: "מחיר בסיס אחרי אחוז ההנחה", formula: "מחיר בסיס × (1 − אחוז הנחה)", value: discountedBasePrice, unit: "ILS" },
    { label: "מחיר עדכני פחות תקרת ההנחה", formula: "מחיר עדכני − תקרת הנחה", value: updatedMinusCap, unit: "ILS" },
    { label: "המחיר המתואם", formula: "הגבוה מבין שני הסכומים הקודמים", value: adjustedPrice, unit: "ILS" },
    { label: "מחיר לפי הנוסחה", formula: "הנמוך מבין מחיר הבסיס והמחיר המתואם", value: formulaPrice, unit: "ILS" },
  );
  if (parkingAddition) steps.push({ label: "תוספת חניה במחיר קבוע", value: parkingAddition, unit: "ILS" });

  return {
    ...result,
    status: statusFrom(issues),
    weightedArea,
    weightedAreaParts: { main: mainPart, balcony: balconyPart, garden: gardenPart, storage: storagePart, parking: parkingPart },
    basePrice,
    updatedPrice,
    discountedBasePrice,
    updatedMinusCap,
    adjustedPrice,
    parkingAddition,
    finalPrice,
    finalPriceRounded: roundShekel(finalPrice),
    bindingConstraint: binding,
    bindingExplanation: explanation,
  };
}
