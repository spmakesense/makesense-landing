import { describe, expect, it } from "vitest";
import { buildContractorSchedule, CONTRACTOR_SCHEDULE } from "./contractor";

describe("contractor payment schedule", () => {
  it("adds up to 100%: 7 + 13 + 5×14 + 10", () => {
    expect(CONTRACTOR_SCHEDULE.reduce((s, m) => s + m.percent, 0)).toBe(100);
  });

  it("uses equity first, then the mortgage", () => {
    const r = buildContractorSchedule({ price: 1_000_000, equityForPurchase: 250_000, annualIndexRate: 0.03, monthsToDelivery: 36 });
    expect(r.rows.map((x) => x.amount!.toNumber())).toEqual([70_000, 130_000, 140_000, 140_000, 140_000, 140_000, 140_000, 100_000]);
    expect(r.rows[0]!.fromEquity!.toNumber()).toBe(70_000);
    expect(r.rows[1]!.fromEquity!.toNumber()).toBe(130_000);
    expect(r.rows[2]!.fromEquity!.toNumber()).toBe(50_000);
    expect(r.rows[2]!.fromMortgage!.toNumber()).toBe(90_000);
    expect(r.rows[7]!.fromMortgage!.toNumber()).toBe(100_000);
    expect(r.totals.fromEquity!.toNumber()).toBe(250_000);
    expect(r.totals.fromMortgage!.toNumber()).toBe(750_000);
  });

  it("first 20% unlinked; later payments linked on 50% of the amount", () => {
    const r = buildContractorSchedule({ price: 1_000_000, equityForPurchase: 0, annualIndexRate: 0.03, monthsToDelivery: 36 });
    expect(r.rows[0]!.indexation!.toNumber()).toBe(0);
    expect(r.rows[1]!.indexation!.toNumber()).toBe(0);
    // Payment 1 at month 6: 140,000 × 0.5 × (1.03^0.5 − 1)
    expect(r.rows[2]!.month!.toNumber()).toBe(6);
    expect(r.rows[2]!.indexation!.toFixed(2)).toBe((140_000 * 0.5 * (Math.pow(1.03, 0.5) - 1)).toFixed(2));
    // Final 10% at delivery (month 36): 100,000 × 0.5 × (1.03^3 − 1) = 4,636.35
    expect(r.rows[7]!.month!.toNumber()).toBe(36);
    expect(r.rows[7]!.indexation!.toFixed(2)).toBe("4636.35");
  });

  it("missing rate leaves indexation missing (not 0) for linked payments", () => {
    const r = buildContractorSchedule({ price: 1_000_000, equityForPurchase: 100_000, annualIndexRate: null, monthsToDelivery: 36 });
    expect(r.rows[2]!.indexation).toBeNull();
    expect(r.totals.indexation).toBeNull();
    expect(r.issues.map((i) => i.code)).toContain("missing_index_rate");
  });

  it("rejects implausible inputs", () => {
    const r = buildContractorSchedule({ price: 1_000_000, equityForPurchase: 0, annualIndexRate: 0.9, monthsToDelivery: 1 });
    expect(r.issues.map((i) => i.code)).toEqual(expect.arrayContaining(["invalid_index_rate", "invalid_months"]));
    expect(r.status).toBe("invalid");
  });
});
