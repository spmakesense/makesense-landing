import { describe, expect, it } from "vitest";
import { calculateFundingPlan } from "./fundingPlan";
import { equityRequirement, LOTTERY_EQUITY_RULE as R, maxPriceForEquity } from "./equityRule";

const s = (x: { toFixed: (n: number) => string } | null | undefined) => (x == null ? null : x.toFixed(0));

describe("lottery equity tiers", () => {
  it("up to 1,675,000 (inclusive): fixed 100,000 equity, mortgage = price − 100,000", () => {
    const r = equityRequirement(1_675_000, R)!;
    expect(s(r.requiredEquity)).toBe("100000");
    expect(s(r.maxMortgage)).toBe("1575000");
    expect(s(equityRequirement(1_200_000, R)!.requiredEquity)).toBe("100000");
  });
  it("above 1,675,000 up to 2,100,000: 10%", () => {
    expect(s(equityRequirement(1_675_001, R)!.requiredEquity)).toBe("167500");
    const r = equityRequirement(2_100_000, R)!;
    expect(s(r.requiredEquity)).toBe("210000");
    expect(s(r.maxMortgage)).toBe("1890000");
  });
  it("above 2,100,000: 25%", () => {
    const r = equityRequirement(2_400_000, R)!;
    expect(s(r.requiredEquity)).toBe("600000");
    expect(s(r.maxMortgage)).toBe("1800000");
  });
  it("missing price → null", () => {
    expect(equityRequirement(null, R)).toBeNull();
  });
  it("highest reachable price for an equity amount", () => {
    expect(maxPriceForEquity(90_000, R)).toBeNull();
    expect(s(maxPriceForEquity(100_000, R))).toBe("1675000");
    expect(s(maxPriceForEquity(180_000, R))).toBe("1800000");
    expect(s(maxPriceForEquity(300_000, R))).toBe("2100000");
    expect(s(maxPriceForEquity(600_000, R))).toBe("2400000");
  });
  it("funding plan uses the rule instead of the ratio", () => {
    const r = calculateFundingPlan({
      purchasePrice: 1_900_000, availableEquity: 250_000, acquisitionExpenses: 50_000, financialReserve: 30_000,
      annualRate: "0.045", years: 25, assumedMaxFinancingRatio: "0.75", equityRule: R,
    });
    expect(s(r.requiredEquity)).toBe("190000");
    expect(s(r.maxMortgageByRule)).toBe("1710000");
    expect(s(r.equityShortfall)).toBe("20000");
    expect(r.equityTierLabel).toContain("10%");
  });
});
