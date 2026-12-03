import { describe, expect, it } from "vitest";
import { applyRentalScenario, calculateRental, type RentalInput } from "./rental";

const BASE: RentalInput = {
  monthlyRent: 5000,
  vacantMonthsPerYear: 1,
  annualOperatingExpenses: { maintenance: 3000, insurance: 1200, management: null, buildingFees: 0, repairsReserve: 1800, taxes: null, other: null },
  purchasePrice: 1_200_000,
  acquisitionExpenses: 30_000,
  renovationExpenses: 0,
  furnishingExpenses: 20_000,
  monthlyMortgagePayment: 4500,
  actualCashInvested: 350_000,
};

describe("rental yield and cash flow", () => {
  it("computes yields and cash flow per the specification", () => {
    const r = calculateRental(BASE);
    expect(r.status).toBe("complete");
    expect(r.grossAnnualRent!.toString()).toBe("60000");
    expect(r.effectiveAnnualRent!.toString()).toBe("55000");
    expect(r.annualOperatingExpenses!.toString()).toBe("6000");
    expect(r.netOperatingIncome!.toString()).toBe("49000");
    expect(r.totalAcquisitionCost!.toString()).toBe("1250000");
    expect(r.grossYield!.toString()).toBe("5");
    expect(r.netYieldBeforeFinancing!.toString()).toBe("3.92");
    expect(r.annualDebtService!.toString()).toBe("54000");
    expect(r.annualCashFlow!.toString()).toBe("-5000");
    expect(r.requiredMonthlyContribution!.toDecimalPlaces(2).toString()).toBe("416.67");
    // (54,000 + 6,000) / 11
    expect(r.breakEvenMonthlyRent!.toDecimalPlaces(2).toString()).toBe("5454.55");
    expect(r.cashOnCashReturn!.toDecimalPlaces(4).toString()).toBe("-1.4286");
  });

  it("lists missing expenses as excluded rather than treating them as known", () => {
    const r = calculateRental(BASE);
    expect(r.excludedCosts).toEqual(expect.arrayContaining(["ניהול נכס", "מסים (אם אומתו)", "הוצאות אחרות"]));
  });

  it("vacancy above 12 months is invalid; 12 months → no break-even", () => {
    expect(calculateRental({ ...BASE, vacantMonthsPerYear: 13 }).status).toBe("invalid");
    const r = calculateRental({ ...BASE, vacantMonthsPerYear: 12 });
    expect(r.breakEvenMonthlyRent).toBeNull();
  });

  it("negative rent is invalid; missing rent is incomplete", () => {
    expect(calculateRental({ ...BASE, monthlyRent: -1 }).status).toBe("invalid");
    expect(calculateRental({ ...BASE, monthlyRent: null }).status).toBe("incomplete");
  });

  it("zero purchase price does not divide by zero", () => {
    const r = calculateRental({ ...BASE, purchasePrice: 0, acquisitionExpenses: 0, furnishingExpenses: 0 });
    expect(r.grossYield).toBeNull();
    expect(r.netYieldBeforeFinancing).toBeNull();
  });

  it("cash-on-cash only with positive documented cash invested", () => {
    expect(calculateRental({ ...BASE, actualCashInvested: null }).cashOnCashReturn).toBeNull();
    expect(calculateRental({ ...BASE, actualCashInvested: 0 }).cashOnCashReturn).toBeNull();
  });

  it("downside scenario: lower rent and higher payment", () => {
    const s = applyRentalScenario(BASE, { rentChange: "-0.1", paymentIncrease: 500, extraVacantMonths: 1, maintenanceIncrease: "0.2" });
    const r = calculateRental(s);
    expect(r.effectiveAnnualRent!.toString()).toBe("45000"); // 4500 × 10
    expect(r.annualDebtService!.toString()).toBe("60000");
    expect(r.annualOperatingExpenses!.toString()).toBe("6960"); // 3,600 + 1,200 + 0 + 2,160
  });
});
