import { describe, expect, it } from "vitest";
import { d } from "../money";
import { loanSummary, maxPrincipalForPayment, monthlyPayment, sensitivityMatrix } from "./amortization";
import { calculateFundingPlan, type FundingPlanInput } from "./fundingPlan";

describe("amortization", () => {
  it("standard payment: 1,000,000 at 5% for 30 years ≈ 5,368.22", () => {
    expect(monthlyPayment(1_000_000, "0.05", 30).toDecimalPlaces(2).toString()).toBe("5368.22");
  });
  it("zero interest: principal / n", () => {
    expect(monthlyPayment(1_200_000, 0, 20).toString()).toBe("5000");
  });
  it("Mode D inverts Mode C", () => {
    const pmt = monthlyPayment(850_000, "0.045", 25);
    expect(maxPrincipalForPayment(pmt, "0.045", 25).minus(850_000).abs().lt("1e-20")).toBe(true);
    expect(maxPrincipalForPayment(5000, 0, 20).toString()).toBe("1200000");
  });
  it("loan summary totals", () => {
    const s = loanSummary(1_200_000, 0, 20);
    expect(s.totalRepayment.toString()).toBe("1200000");
    expect(s.totalInterest.toString()).toBe("0");
  });
  it("sensitivity matrix flags payments above budget", () => {
    const m = sensitivityMatrix(1_000_000, ["0.035", "0.06"], [15, 30], 6000);
    expect(m[0]![1]!.exceedsBudget).toBe(false); // 3.5%/30y ≈ 4,490
    expect(m[1]![0]!.exceedsBudget).toBe(true); // 6%/15y ≈ 8,439
  });
});

const BASE: FundingPlanInput = {
  purchasePrice: 1_000_000,
  availableEquity: 400_000,
  acquisitionExpenses: 30_000,
  financialReserve: 50_000,
  annualRate: "0.05",
  years: 25,
};

describe("funding plan", () => {
  it("equity for purchase and required mortgage", () => {
    const r = calculateFundingPlan(BASE);
    expect(r.status).toBe("complete");
    expect(r.availableEquityForPurchase!.toString()).toBe("320000");
    expect(r.requiredMortgage!.toString()).toBe("680000");
    expect(r.loanToPrice!.toString()).toBe("0.68");
    expect(r.termPayments.map((t) => t.years)).toEqual([15, 20, 25, 30]);
    expect(r.financingVerificationMessage).toBe("נדרשת בדיקת זכאות למימון מול היועץ והבנק.");
  });

  it("only verified grants are deducted, and never twice", () => {
    const r = calculateFundingPlan({
      ...BASE,
      grants: [
        { id: "location", label: "מענק מקום", amount: 60_000, verified: true },
        { id: "location", label: "מענק מקום", amount: 60_000, verified: true },
        { id: "other", label: "מענק נוסף", amount: 20_000, verified: false },
      ],
    });
    expect(r.eligibleGrant.toString()).toBe("60000");
    expect(r.requiredMortgage!.toString()).toBe("620000");
    expect(r.excludedGrants).toHaveLength(2);
  });

  it("expenses and reserve above equity produce a separate funding gap", () => {
    const r = calculateFundingPlan({ ...BASE, availableEquity: 50_000 });
    expect(r.availableEquityForPurchase!.toString()).toBe("0");
    expect(r.fundingGap!.toString()).toBe("30000");
    expect(r.requiredMortgage!.toString()).toBe("1000000");
    expect(r.issues.map((i) => i.code)).toContain("funding_gap");
  });

  it("equity exceeding purchase cost → zero mortgage and surplus", () => {
    const r = calculateFundingPlan({ ...BASE, availableEquity: 1_200_000 });
    expect(r.requiredMortgage!.toString()).toBe("0");
    expect(r.surplusEquity!.toString()).toBe("120000");
    expect(r.monthlyPayment!.toString()).toBe("0");
  });

  it("illustrative financing ratio → required equity and shortfall", () => {
    const r = calculateFundingPlan({ ...BASE, assumedMaxFinancingRatio: "0.75" });
    expect(r.requiredEquity!.toString()).toBe("250000");
    expect(r.equityShortfall!.toString()).toBe("0");
    const r2 = calculateFundingPlan({ ...BASE, availableEquity: 200_000, assumedMaxFinancingRatio: "0.75" });
    // equity for purchase 120,000 → shortfall 130,000
    expect(r2.equityShortfall!.toString()).toBe("130000");
  });

  it("Mode A: affordable price limited by payment or by equity", () => {
    const r = calculateFundingPlan({ ...BASE, maxMonthlyPayment: 5000, annualRate: 0, years: 20 });
    // max mortgage 1,200,000 + equity 320,000
    expect(r.maxAffordableMortgage!.toString()).toBe("1200000");
    expect(r.maxAffordablePrice!.toString()).toBe("1520000");
    expect(r.maxAffordablePriceConstraint).toBe("monthlyPayment");
    const r2 = calculateFundingPlan({ ...BASE, maxMonthlyPayment: 5000, annualRate: 0, years: 20, assumedMaxFinancingRatio: "0.75" });
    // by equity: 320,000 / 0.25 = 1,280,000
    expect(r2.maxAffordablePrice!.toString()).toBe("1280000");
    expect(r2.maxAffordablePriceConstraint).toBe("equity");
  });

  it("payment-to-income indicators", () => {
    const r = calculateFundingPlan({ ...BASE, annualRate: 0, years: 20, monthlyNetIncome: 20_000, existingMonthlyObligations: 1000 });
    // 680,000 / 240 = 2,833.33…
    expect(r.paymentToIncome!.toDecimalPlaces(4).toString()).toBe("0.1417");
    expect(r.paymentPlusObligationsToIncome!.toDecimalPlaces(4).toString()).toBe("0.1917");
  });

  it("missing equity and invalid inputs", () => {
    expect(calculateFundingPlan({ ...BASE, availableEquity: null }).status).toBe("incomplete");
    expect(calculateFundingPlan({ ...BASE, annualRate: "0.4" }).status).toBe("invalid");
    expect(calculateFundingPlan({ ...BASE, years: 0 }).status).toBe("invalid");
    expect(calculateFundingPlan({ ...BASE, purchasePrice: -5 }).status).toBe("invalid");
  });

  it("future equity is reported separately and not counted", () => {
    const r = calculateFundingPlan({ ...BASE, additionalExpectedEquity: 200_000 });
    expect(r.futureEquity!.toString()).toBe("200000");
    expect(r.requiredMortgage!.toString()).toBe("680000");
  });
});

it("decimal precision: no float drift", () => {
  expect(d("0.1").plus("0.2").toString()).toBe("0.3");
});
