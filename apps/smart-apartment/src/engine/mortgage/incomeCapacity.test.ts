import { describe, expect, it } from "vitest";
import { monthlyPayment } from "./amortization";
import { incomeCapacity } from "./incomeCapacity";

const base = { monthlyNetIncome: 20000, existingMonthlyObligations: 2000, paymentCapRatio: "0.35", annualRate: "0.045", years: 25 };

describe("incomeCapacity", () => {
  it("max repayment is 35% of disposable income and the max mortgage repays exactly that", () => {
    const r = incomeCapacity(base);
    expect(r.status).toBe("complete");
    expect(r.disposableIncome!.toNumber()).toBe(18000);
    expect(r.maxMonthlyPayment!.toNumber()).toBe(6300);
    expect(monthlyPayment(r.maxMortgage!, "0.045", 25).toDecimalPlaces(6).toNumber()).toBe(6300);
    expect(Math.round(r.maxMortgage!.toNumber())).toBe(1133435);
  });

  it("required income for the requested mortgage = payment / cap + obligations; shortfall when income is lower", () => {
    const r = incomeCapacity({ ...base, targetMortgage: 1500000 });
    const pmt = monthlyPayment(1500000, "0.045", 25);
    expect(r.targetMonthlyPayment!.eq(pmt)).toBe(true);
    expect(r.requiredIncome!.eq(pmt.div("0.35").plus(2000))).toBe(true);
    expect(r.incomeShortfall!.eq(r.requiredIncome!.minus(20000))).toBe(true);
    const ok = incomeCapacity({ ...base, targetMortgage: 800000 });
    expect(ok.incomeShortfall!.isZero()).toBe(true);
  });

  it("a cap above 40% is rejected; 40% is the maximum", () => {
    expect(incomeCapacity({ ...base, paymentCapRatio: "0.41" }).status).toBe("invalid");
    const r = incomeCapacity({ ...base, paymentCapRatio: "0.40" });
    expect(r.maxMonthlyPayment!.toNumber()).toBe(7200);
  });

  it("missing income leaves the result incomplete, never 0", () => {
    const r = incomeCapacity({ ...base, monthlyNetIncome: null });
    expect(r.status).toBe("incomplete");
    expect(r.maxMortgage).toBeNull();
    expect(r.maxMonthlyPayment).toBeNull();
  });

  it("obligations above income give no repayment capacity", () => {
    const r = incomeCapacity({ ...base, existingMonthlyObligations: 21000 });
    expect(r.maxMonthlyPayment!.isZero()).toBe(true);
    expect(r.maxMortgage!.isZero()).toBe(true);
    expect(r.issues.some((i) => i.code === "no_disposable_income")).toBe(true);
  });
});
