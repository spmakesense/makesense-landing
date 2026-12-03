import { describe, expect, it } from "vitest";
import { deriveCalculator } from "./derive";
import { emptyState, exampleState } from "./state";

describe("calculator derive layer (UI ↔ engine)", () => {
  it("example 4-room type reproduces reference Example A through the net-price UI path", () => {
    const s = exampleState();
    s.project.discountCap = "500000"; // reference Example A uses a 500,000 cap
    const d = deriveCalculator(s);
    const four = d.apartments.find((a) => a.apt.id === "ex-4")!;
    expect(four.price!.weightedArea!.toString()).toBe("108");
    expect(four.price!.finalPriceRounded!.toString()).toBe("1698595");
    expect(four.effectiveKind).toBe("calculated");
  });

  it("discount cap defaults to 600,000 and an empty cap is reported as missing", () => {
    const s = exampleState();
    expect(s.project.discountCap).toBe("600000");
    expect(emptyState().project.discountCap).toBe("600000");
    s.project.discountCap = "";
    const empty = deriveCalculator(s).apartments.find((a) => a.apt.id === "ex-4")!;
    expect(empty.price!.status).toBe("incomplete");
    expect(empty.price!.issues.some((i) => i.code === "missing_discount_cap")).toBe(true);
    expect(empty.effectivePrice).toBeNull();
  });

  it("discount cap is user-editable", () => {
    const s = exampleState();
    s.project.discountCap = "600000";
    const four = deriveCalculator(s).apartments.find((a) => a.apt.id === "ex-4")!;
    // final = min(base 1,868,780.16, max(discounted 1,401,585.12, updated 2,198,594.88 − 600,000))
    expect(four.price!.discountCap!.toString()).toBe("600000");
    expect(four.price!.finalPriceRounded!.toString()).toBe("1598595");
    expect(four.price!.bindingConstraint).toBe("discountCap");
  });

  it("shared defaults: areas are entered once and inherited by every type", () => {
    const s = exampleState();
    s.defaults.area4 = "110";
    s.defaults.balconyArea = "10";
    const d = deriveCalculator(s);
    const four = d.apartments.find((a) => a.apt.id === "ex-4")!;
    const six = d.apartments.find((a) => a.apt.id === "ex-6")!;
    expect(four.areas).toEqual({ mainArea: "110", balconyArea: "10", storageArea: "6" });
    // W = 110 + 10·0.3 + 6·0.4 + 1·2 = 117.4
    expect(four.price!.weightedArea!.toString()).toBe("117.4");
    expect(six.areas.mainArea).toBe("140");
  });

  it("a type's own value overrides the shared default; clearing it restores the default", () => {
    const s = exampleState();
    const four = s.apartments.find((a) => a.id === "ex-4")!;
    four.balconyArea = "20";
    expect(deriveCalculator(s).apartments.find((a) => a.apt.id === "ex-4")!.areas.balconyArea).toBe("20");
    four.balconyArea = "";
    expect(deriveCalculator(s).apartments.find((a) => a.apt.id === "ex-4")!.areas.balconyArea).toBe("12");
  });

  it("no area anywhere means incomplete, never zero", () => {
    const s = emptyState();
    const a = deriveCalculator(s).apartments[0]!;
    expect(a.areas.mainArea).toBe("");
    expect(a.effectivePrice).toBeNull();
  });

  it("an official price takes precedence and is not discounted again", () => {
    const s = exampleState();
    s.apartments[1]!.officialPrice = "1650000";
    s.apartments[1]!.officialPriceVat = "includes";
    const four = deriveCalculator(s).apartments[1]!;
    expect(four.effectiveKind).toBe("official_g4");
    expect(four.effectivePrice!.toString()).toBe("1650000");
    expect(four.discrepancy!.significant).toBe(true);
  });

  it("official price with unknown VAT status is not used for financing", () => {
    const s = exampleState();
    s.apartments[1]!.officialPrice = "1650000";
    s.apartments[1]!.officialPriceVat = "unknown";
    const four = deriveCalculator(s).apartments[1]!;
    expect(four.effectiveKind).toBe("calculated");
    expect(four.officialIssues[0]!.code).toBe("vat_status_unknown");
  });

  it("identical inputs give identical results (determinism)", () => {
    const a = deriveCalculator(exampleState());
    const b = deriveCalculator(exampleState());
    expect(a.apartments.map((x) => x.funding.monthlyPayment?.toString())).toEqual(b.apartments.map((x) => x.funding.monthlyPayment?.toString()));
  });

  it("empty state produces no fabricated numbers", () => {
    const d = deriveCalculator(emptyState());
    for (const a of d.apartments) {
      expect(a.effectivePrice).toBeNull();
      expect(a.funding.requiredMortgage).toBeNull();
      expect(a.rental).toBeNull();
    }
  });

  it("program mismatch warns", () => {
    const s = exampleState();
    s.project.program = "dira_behanacha";
    expect(deriveCalculator(s).programWarning).not.toBeNull();
  });

  it("rental is not computed without an entered rent", () => {
    expect(deriveCalculator(exampleState()).apartments[0]!.rental).toBeNull();
  });
});

describe("which apartment can you buy (withinMaxPrice)", () => {
  it("compares each price used for analysis with the estimated maximum price", () => {
    const r = deriveCalculator(exampleState());
    const max = r.profile.maxAffordablePrice!;
    expect(max).not.toBeNull();
    for (const a of r.apartments) {
      expect(a.withinMaxPrice).toBe(a.effectivePrice!.lte(max));
    }
    // Synthetic example: equity-limited maximum (435,000 ÷ 25% = 1,740,000) → 3 and 4 rooms fit, 5 and 6 do not.
    expect(max.toFixed(0)).toBe("1740000");
    expect(r.apartments.map((a) => a.withinMaxPrice)).toEqual([true, true, false, false]);
  });

  it("is null (not false) when the maximum price cannot be estimated", () => {
    const s = exampleState();
    s.finance.maxPayment = "";
    s.finance.desiredPayment = "";
    s.finance.financingRatioPercent = "";
    const r = deriveCalculator(s);
    expect(r.profile.maxAffordablePrice).toBeNull();
    expect(r.apartments.every((a) => a.withinMaxPrice === null)).toBe(true);
  });
});
