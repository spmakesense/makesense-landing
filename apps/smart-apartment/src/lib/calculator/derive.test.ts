import { describe, expect, it } from "vitest";
import { deriveCalculator } from "./derive";
import { emptyState, exampleState } from "./state";

describe("calculator derive layer (UI ↔ engine)", () => {
  it("example 4-room type reproduces reference Example A through the net-price UI path", () => {
    const d = deriveCalculator(exampleState());
    const four = d.apartments.find((a) => a.apt.id === "ex-4")!;
    expect(four.price!.weightedArea!.toString()).toBe("108");
    expect(four.price!.finalPriceRounded!.toString()).toBe("1698595");
    expect(four.effectiveKind).toBe("calculated");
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
