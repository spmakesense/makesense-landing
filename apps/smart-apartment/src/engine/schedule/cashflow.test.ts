import { describe, expect, it } from "vitest";
import { D } from "../money";
import { monthlyPayment } from "../mortgage/amortization";
import { buildConstructionCashflow } from "./cashflow";

const tr = (m: number, a: number) => ({ month: new D(m), amount: new D(a) });
const base = {
  tranches: [tr(0, 100000), tr(1.5, 0), tr(6, 200000), tr(12, 300000)],
  annualRate: "0.05",
  years: 25,
  currentRent: 5000,
  monthsToDelivery: 24,
  mode: "full" as const,
};

describe("construction cashflow", () => {
  it("full repayment: each tranche starts the month after its draw; rent stops at delivery", () => {
    const r = buildConstructionCashflow(base);
    expect(r.status).toBe("complete");
    expect(r.deliveryMonth).toBe(24);
    expect(r.points).toHaveLength(24 + 12 + 1);
    const p100 = monthlyPayment(100000, "0.05", 25);
    expect(r.points[0]!.mortgage.toNumber()).toBe(0);
    expect(r.points[0]!.total.toNumber()).toBe(5000);
    expect(r.points[1]!.mortgage.toFixed(6)).toBe(p100.toFixed(6));
    const all = monthlyPayment(100000, "0.05", 25).plus(monthlyPayment(200000, "0.05", 25)).plus(monthlyPayment(300000, "0.05", 25));
    expect(r.points[23]!.total.toFixed(4)).toBe(all.plus(5000).toFixed(4));
    expect(r.points[24]!.rent.toNumber()).toBe(0);
    expect(r.points[24]!.total.toFixed(4)).toBe(all.toFixed(4));
    expect(r.summary.overlapMonths).toBe(23);
    expect(r.summary.rentUntilDelivery!.toNumber()).toBe(120000);
    expect(r.summary.peakMonth).toBe(13);
  });

  it("interest only until delivery, then one Spitzer loan on the whole amount", () => {
    const r = buildConstructionCashflow({ ...base, mode: "interest" });
    expect(r.points[7]!.mortgage.toFixed(4)).toBe(new D(300000).times("0.05").div(12).toFixed(4));
    expect(r.points[24]!.mortgage.toFixed(4)).toBe(monthlyPayment(600000, "0.05", 25).toFixed(4));
  });

  it("no rent entered: mortgage only with a warning; missing rate is an error", () => {
    const r = buildConstructionCashflow({ ...base, currentRent: null });
    expect(r.hasRent).toBe(false);
    expect(r.issues.some((i) => i.code === "missing_rent")).toBe(true);
    expect(r.points[0]!.total.toNumber()).toBe(0);
    expect(buildConstructionCashflow({ ...base, annualRate: null }).points).toHaveLength(0);
  });

  it("groups the construction months into periods with the same cost, then one row from delivery", () => {
    const r = buildConstructionCashflow({
      tranches: [tr(0, 0), tr(6, 300_000), tr(18, 300_000)],
      annualRate: "0.05", years: 25, currentRent: 5000, monthsToDelivery: 24, mode: "full",
    });
    const p = r.periods;
    expect(p.map((x) => [x.fromMonth, x.toMonth])).toEqual([[0, 6], [7, 18], [19, 23], [24, null]]);
    expect(p[0]!.mortgage.toFixed(0)).toBe("0");
    expect(p[0]!.periodTotal!.toFixed(0)).toBe("35000");
    expect(p[3]!.afterDelivery).toBe(true);
    expect(p[3]!.drawn.toFixed(0)).toBe("600000");
    const sum = p.filter((x) => !x.afterDelivery).reduce((a, x) => a + x.periodTotal!.toNumber(), 0);
    expect(sum).toBeCloseTo(r.totalUntilDelivery!.toNumber(), 6);
  });
});
