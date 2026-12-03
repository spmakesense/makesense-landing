import { describe, expect, it } from "vitest";
import { d } from "../money";
import { grossToNet } from "../vat";
import { calculatePriceTarget, type PriceTargetInput } from "./priceTarget";
import { comparePrices, resolveEffectivePrice } from "./priceSources";
import { PRICE_TARGET_3_REFERENCE_V1 as RULE, type PricingRule } from "./rules";

const APT = { mainArea: 100, balconyArea: 12, gardenArea: 0, storageArea: 6, parkingCount: 1 };
const VAT = d("0.18");

function grossInput(base: string, upd: string, over: Partial<PriceTargetInput> = {}): PriceTargetInput {
  return {
    rule: RULE,
    basePricePerSqm: { value: base, vatStatus: "includes" },
    updatedPricePerSqm: { value: upd, vatStatus: "includes" },
    apartment: APT,
    ...over,
  };
}

function netInput(base: string, upd: string, over: Partial<PriceTargetInput> = {}): PriceTargetInput {
  // Exact net values derived from gross fixtures — no intermediate rounding.
  return {
    rule: RULE,
    basePricePerSqm: { value: grossToNet(d(base), VAT), vatStatus: "excludes" },
    updatedPricePerSqm: { value: grossToNet(d(upd), VAT), vatStatus: "excludes" },
    apartment: APT,
    ...over,
  };
}

describe("Price Target 3.0 reference — acceptance fixtures", () => {
  it("Example A (lottery 2628), gross input", () => {
    const r = calculatePriceTarget(grossInput("17303.52", "20357.36"));
    expect(r.status).toBe("complete");
    expect(r.weightedArea!.toString()).toBe("108");
    expect(r.basePrice!.toString()).toBe("1868780.16");
    expect(r.updatedPrice!.toString()).toBe("2198594.88");
    expect(r.finalPrice!.toString()).toBe("1698594.88");
    expect(r.finalPriceRounded!.toString()).toBe("1698595");
    expect(r.bindingConstraint).toBe("discountCap");
  });

  it("Example A, net input (exact net = gross / 1.18)", () => {
    const r = calculatePriceTarget(netInput("17303.52", "20357.36"));
    expect(r.status).toBe("complete");
    expect(r.weightedArea!.toString()).toBe("108");
    expect(r.finalPriceRounded!.toString()).toBe("1698595");
    expect(r.finalPrice!.minus("1698594.88").abs().lt("1e-20")).toBe(true);
  });

  it("Example B (lottery 2685), gross input", () => {
    const r = calculatePriceTarget(grossInput("21176", "29422"));
    expect(r.status).toBe("complete");
    expect(r.weightedArea!.toString()).toBe("108");
    expect(r.finalPrice!.toString()).toBe("2287008");
    expect(r.bindingConstraint).toBe("basePrice");
  });

  it("Example B, net input", () => {
    const r = calculatePriceTarget(netInput("21176", "29422"));
    expect(r.finalPriceRounded!.toString()).toBe("2287008");
  });
});

describe("Price Target 3.0 — configuration and edge cases", () => {
  it("cross-check: 12,155 / 16,797 net per sqm, cap 600,000 → 1,540,610; plain-language steps", () => {
    const r = calculatePriceTarget({
      rule: RULE,
      basePricePerSqm: { value: "12155", vatStatus: "excludes" },
      updatedPricePerSqm: { value: "16797", vatStatus: "excludes" },
      apartment: APT,
      discountCap: 600000,
    });
    expect(r.basePrice!.toDecimalPlaces(0).toString()).toBe("1549033");
    expect(r.finalPriceRounded!.toString()).toBe("1540610");
    expect(r.bindingConstraint).toBe("discountCap");
    expect(r.bindingExplanation).toContain("ועומדת על 0.5%");
    const area = r.steps.find((s) => s.unit === "sqm")!;
    expect(area.formula).toBe("100 מ״ר עיקרי + מרפסת 12×0.3 + מחסן 6×0.4 + חניה 1×2");
    expect(area.formula).not.toContain("min(");
  });

  it("configurable VAT rate changes the gross price per sqm", () => {
    const r = calculatePriceTarget({
      rule: RULE,
      basePricePerSqm: { value: 10000, vatStatus: "excludes" },
      updatedPricePerSqm: { value: 12000, vatStatus: "excludes" },
      vatRate: "0.17",
      apartment: APT,
    });
    expect(r.grossBasePricePerSqm!.toString()).toBe("11700");
    expect(r.grossUpdatedPricePerSqm!.toString()).toBe("14040");
  });

  it("configurable discount: 20% binds when the cap path is lower", () => {
    // base 108*10000=1,080,000; discounted 864,000; updated 108*11000=1,188,000 − 500,000 = 688,000
    const r = calculatePriceTarget(grossInput("10000", "11000", { discountRate: "0.2" }));
    expect(r.finalPrice!.toString()).toBe("864000");
    expect(r.bindingConstraint).toBe("discountRate");
  });

  it("discount cap of 250,000 ILS", () => {
    // Example A with cap 250k: updated − 250k = 1,948,594.88 > base 1,868,780.16 → base price
    const r = calculatePriceTarget(grossInput("17303.52", "20357.36", { discountCap: 250000 }));
    expect(r.finalPrice!.toString()).toBe("1868780.16");
    expect(r.bindingConstraint).toBe("basePrice");
    // A tighter case where the 250k cap binds: base 20000, updated 21000
    const r2 = calculatePriceTarget(grossInput("20000", "21000", { discountCap: 250000 }));
    // base 2,160,000; discounted 1,620,000; updated 2,268,000 − 250,000 = 2,018,000 → 2,018,000
    expect(r2.finalPrice!.toString()).toBe("2018000");
    expect(r2.bindingConstraint).toBe("discountCap");
  });

  it("zero parking / zero balcony / zero storage", () => {
    const r = calculatePriceTarget(
      grossInput("10000", "11000", { apartment: { mainArea: 80, balconyArea: 0, gardenArea: 0, storageArea: 0, parkingCount: 0 } }),
    );
    expect(r.status).toBe("complete");
    expect(r.weightedArea!.toString()).toBe("80");
  });

  it("missing inputs are never treated as zero", () => {
    const r = calculatePriceTarget(
      grossInput("10000", "11000", { apartment: { mainArea: 80, balconyArea: null, gardenArea: 0, storageArea: 0, parkingCount: 0 } }),
    );
    expect(r.status).toBe("incomplete");
    expect(r.finalPrice).toBeNull();
    expect(r.issues.map((i) => i.code)).toContain("missing_balconyArea");

    const r2 = calculatePriceTarget({ ...grossInput("10000", "11000"), updatedPricePerSqm: { value: null, vatStatus: "excludes" } });
    expect(r2.status).toBe("incomplete");
    expect(r2.issues.map((i) => i.code)).toContain("missing_updated_price");
  });

  it("garden without a verified coefficient returns an incomplete calculation", () => {
    const r = calculatePriceTarget(grossInput("10000", "11000", { apartment: { ...APT, gardenArea: 40 } }));
    expect(r.status).toBe("incomplete");
    expect(r.finalPrice).toBeNull();
    expect(r.issues.map((i) => i.code)).toContain("unsupported_garden");
  });

  it("balcony above the verified threshold returns an incomplete calculation", () => {
    const r = calculatePriceTarget(grossInput("10000", "11000", { apartment: { ...APT, balconyArea: 32 } }));
    expect(r.status).toBe("incomplete");
    expect(r.issues.map((i) => i.code)).toContain("unsupported_balcony_excess");
  });

  it("balcony exactly at the threshold is supported", () => {
    const r = calculatePriceTarget(grossInput("10000", "11000", { apartment: { ...APT, balconyArea: 30 } }));
    expect(r.status).toBe("complete");
    expect(r.weightedArea!.toString()).toBe("113.4"); // 100 + 30×0.3 + 6×0.4 + 1×2
  });

  it("negative values are invalid", () => {
    const r = calculatePriceTarget(grossInput("-1", "11000"));
    expect(r.status).toBe("invalid");
  });

  it("unknown VAT status requires verification", () => {
    const r = calculatePriceTarget({ ...grossInput("10000", "11000"), basePricePerSqm: { value: 10000, vatStatus: "unknown" } });
    expect(r.status).toBe("incomplete");
    expect(r.issues.map((i) => i.code)).toContain("vat_status_unknown");
  });

  it("fixed parking price rule adds the parking price after the formula", () => {
    const rule: PricingRule = {
      ...RULE,
      coefficients: { ...RULE.coefficients, parking: { method: "fixedPrice", pricePerSpace: "70000", vatIncluded: true } },
    };
    const r = calculatePriceTarget({ ...grossInput("10000", "11000"), rule });
    // weighted area without parking: 100 + 3.6 + 2.4 = 106
    expect(r.weightedArea!.toString()).toBe("106");
    expect(r.parkingAddition!.toString()).toBe("70000");
  });
});

describe("Price sources — official prices, double VAT and double discount", () => {
  it("official G4 price including VAT is used as-is (no discount, no VAT)", () => {
    const e = resolveEffectivePrice(
      [
        { kind: "calculated", price: { value: "1698594.88", vatStatus: "includes" }, verification: "unverified" },
        { kind: "official_g4", price: { value: 710013, vatStatus: "includes" }, verification: "verified" },
      ],
      null,
      VAT,
    );
    expect(e.kind).toBe("official_g4");
    expect(e.amount!.toString()).toBe("710013");
  });

  it("prevents double VAT: a price already including VAT is not grossed again", () => {
    const once = resolveEffectivePrice([{ kind: "official_g4", price: { value: 1000000, vatStatus: "excludes" }, verification: "verified" }], null, VAT);
    expect(once.amount!.toString()).toBe("1180000");
    const again = resolveEffectivePrice([{ kind: "official_g4", price: { value: once.amount!, vatStatus: "includes" }, verification: "verified" }], null, VAT);
    expect(again.amount!.toString()).toBe("1180000");
  });

  it("prevents double discount: the official price never passes through the discount formula", () => {
    const e = resolveEffectivePrice([{ kind: "official_g4", price: { value: 985456, vatStatus: "includes" }, verification: "verified" }], "official_g4", VAT);
    expect(e.amount!.toString()).toBe("985456");
  });

  it("unknown VAT status on an official price blocks its use", () => {
    const e = resolveEffectivePrice([{ kind: "official_g4", price: { value: 985456, vatStatus: "unknown" }, verification: "unverified" }], null, VAT);
    expect(e.amount).toBeNull();
    expect(e.issues[0]!.code).toBe("vat_status_unknown");
  });

  it("market value is never a purchase price", () => {
    const e = resolveEffectivePrice([{ kind: "market_estimate", price: { value: 1, vatStatus: "includes" }, verification: "unverified" }], "market_estimate", VAT);
    expect(e.amount).toBeNull();
  });

  it("compares estimated and official prices", () => {
    const c = comparePrices(d(1000000), d(1050000))!;
    expect(c.difference.toString()).toBe("50000");
    expect(c.significant).toBe(true);
  });
});
