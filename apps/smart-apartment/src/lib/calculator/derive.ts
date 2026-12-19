import {
  applyRentalScenario,
  calculateFundingPlan,
  calculatePriceTarget,
  calculateRental,
  comparePrices,
  ENGINE_VERSION,
  ILLUSTRATIVE_RATES,
  maybe,
  percentToFraction,
  PRICE_TARGET_3_REFERENCE_V1,
  resolveEffectivePrice,
  sensitivityMatrix,
  totalAcquisitionCosts,
  buildContractorSchedule,
  buildConstructionCashflow,
  type ConstructionCashflowResult,
  type ContractorScheduleResult,
  type AcquisitionTotal,
  STANDARD_TERMS,
  toGrossPrice,
  type Dec,
  type FundingPlanInput,
  type FundingPlanResult,
  type Issue,
  type PriceDiscrepancy,
  type PriceRecord,
  type PriceSourceKind,
  type PriceTargetResult,
  type RentalInput,
  type RentalResult,
  type SensitivityCell,
} from "@/engine";
import { d, D, incomeCapacity, LOTTERY_EQUITY_RULE, type IncomeCapacityResult } from "@/engine";
import { resolvedAreas, type ApartmentTypeForm, type CalculatorState } from "./state";

export interface ApartmentDerived {
  apt: ApartmentTypeForm;
  /** Areas used in the calculation: the type's own value, otherwise the shared default. */
  areas: { mainArea: string; balconyArea: string; storageArea: string };
  title: string;
  price: PriceTargetResult | null;
  /** Government discount actually granted by the formula (basePrice − formula price). */
  discountAmount: Dec | null;
  officialGross: Dec | null;
  officialIssues: Issue[];
  effectiveKind: PriceSourceKind | null;
  effectivePrice: Dec | null;
  discrepancy: PriceDiscrepancy | null;
  funding: FundingPlanResult;
  rental: RentalResult | null;
  /** Downside scenarios (only when the base rental calculation is complete). */
  rentalScenarios: { key: string; label: string; result: RentalResult }[];
  sensitivity: SensitivityCell[][] | null;
  marketValue: Dec | null;
  /**
   * Price used for analysis ≤ the household's estimated maximum price (profile.maxAffordablePrice).
   * null when either value is missing. An estimate only, never a financing approval.
   */
  withinMaxPrice: boolean | null;
}

export interface Derived {
  /** Contractor payment schedule for the selected apartment. */
  contractor: ContractorScheduleResult;
  /** Monthly rent + mortgage during construction and after delivery (selected apartment). */
  cashflow: ConstructionCashflowResult;
  mortgageForSchedule: Dec | null;
  mortgageOverridden: boolean;
  acquisition: AcquisitionTotal;
  vatRate: Dec | null;
  programWarning: string | null;
  profile: FundingPlanResult;
  /** Repayment capacity from income and obligations, and the income needed for the requested mortgage. */
  income: IncomeCapacityResult;
  /** Maximum monthly repayment used everywhere: income × cap when income is known, else the entered maximum. */
  maxPayment: Dec | null;
  apartments: ApartmentDerived[];
  selected: ApartmentDerived | null;
  rates: string[];
  terms: number[];
  engineVersion: string;
  ruleId: string;
  ruleVersion: string;
}

export function apartmentTitle(a: ApartmentTypeForm, index: number): string {
  if (a.label.trim()) return a.label.trim();
  if (a.rooms.trim()) return `${a.rooms.trim()} חדרים`;
  return `סוג דירה ${index + 1}`;
}

function monthlyToAnnual(v: string): Dec | null {
  const x = maybe(v);
  return x === null ? null : x.times(12);
}

export function deriveCalculator(s: Omit<CalculatorState, "notes" | "reportOptions">): Derived {
  const p = s.project;
  const f = s.finance;
  const acquisition = totalAcquisitionCosts(s.acquisition);
  const vatRate = percentToFraction(p.vatPercent);
  const usePt3 = p.pricingMethod === "price_target_3_reference";
  const programWarning =
    usePt3 && p.program !== "mechir_matara"
      ? "שיטת החישוב של מחיר מטרה 3.0 לא אומתה עבור התוכנית שנבחרה. מומלץ להזין את המחיר הרשמי של הדירה."
      : null;

  const grants = p.grantAmount.trim()
    ? [{ id: "project-grant", label: "מענק", amount: p.grantAmount, verified: p.grantVerified }]
    : [];

  const capacityInput = {
    monthlyNetIncome: f.monthlyNetIncome,
    existingMonthlyObligations: f.existingObligations,
    paymentCapRatio: percentToFraction(f.paymentCapPercent ?? "35"),
    annualRate: percentToFraction(f.ratePercent),
    years: f.years,
  };
  const capacity = incomeCapacity(capacityInput);
  const maxPayment = capacity.maxMonthlyPayment ?? maybe(f.maxPayment);

  const financeBase: Omit<FundingPlanInput, "purchasePrice" | "marketValue"> = {
    availableEquity: f.availableEquity,
    additionalExpectedEquity: f.additionalEquity,
    additionalEquityDate: f.additionalEquityDate || null,
    grants,
    acquisitionExpenses: acquisition.total,
    financialReserve: f.financialReserve,
    monthlyNetIncome: f.monthlyNetIncome,
    existingMonthlyObligations: f.existingObligations,
    desiredMonthlyPayment: f.desiredPayment,
    maxMonthlyPayment: maxPayment,
    annualRate: percentToFraction(f.ratePercent),
    years: f.years,
    assumedMaxFinancingRatio: percentToFraction(f.financingRatioPercent),
    equityRule: (f.financingRule ?? "lottery") === "lottery" ? LOTTERY_EQUITY_RULE : null,
    terms: STANDARD_TERMS,
  };

  const profile = calculateFundingPlan({ ...financeBase, purchasePrice: null });

  const apartments = s.apartments.map((apt, i): ApartmentDerived => {
    const areas = resolvedAreas(apt, s.defaults);
    const price = usePt3
      ? calculatePriceTarget({
          rule: PRICE_TARGET_3_REFERENCE_V1,
          basePricePerSqm: { value: p.basePriceNet, vatStatus: "excludes" },
          updatedPricePerSqm: { value: p.updatedPriceNet, vatStatus: "excludes" },
          vatRate,
          discountRate: percentToFraction(p.discountPercent),
          discountCap: p.discountCap,
          apartment: {
            mainArea: areas.mainArea,
            balconyArea: areas.balconyArea,
            gardenArea: apt.gardenArea,
            storageArea: areas.storageArea,
            parkingCount: apt.parkingCount,
          },
        })
      : null;

    const official = toGrossPrice({ value: apt.officialPrice, vatStatus: apt.officialPriceVat }, vatRate, "officialPrice");
    const records: PriceRecord[] = [];
    if (price?.finalPrice)
      records.push({ kind: "calculated", price: { value: price.finalPrice, vatStatus: "includes" }, verification: "unverified", ruleVersion: price.ruleVersion });
    if (maybe(apt.officialPrice) !== null)
      records.push({ kind: "official_g4", price: { value: apt.officialPrice, vatStatus: apt.officialPriceVat }, verification: "unverified" });
    const eff = resolveEffectivePrice(records, null, vatRate);
    const marketValue = maybe(apt.marketValue);

    const funding = calculateFundingPlan({ ...financeBase, purchasePrice: eff.amount, marketValue });

    let rental: RentalResult | null = null;
    let rentalScenarios: ApartmentDerived["rentalScenarios"] = [];
    if (maybe(apt.monthlyRent) !== null) {
      const r = s.rental;
      const acq = acquisition.total;
      const reno = maybe(r.renovation);
      const furn = maybe(r.furnishing);
      const invested =
        eff.amount && funding.requiredMortgage
          ? eff.amount.plus(acq ?? 0).plus(reno ?? 0).plus(furn ?? 0).minus(funding.requiredMortgage)
          : null;
      const rentalInput: RentalInput = {
        monthlyRent: apt.monthlyRent,
        vacantMonthsPerYear: r.vacantMonths,
        annualOperatingExpenses: {
          maintenance: monthlyToAnnual(r.maintenance),
          insurance: monthlyToAnnual(r.insurance),
          management: monthlyToAnnual(r.management),
          buildingFees: monthlyToAnnual(r.buildingFees),
          repairsReserve: monthlyToAnnual(r.repairsReserve),
          taxes: monthlyToAnnual(r.taxes),
          other: monthlyToAnnual(r.other),
        },
        purchasePrice: eff.amount,
        acquisitionExpenses: acq,
        renovationExpenses: reno,
        furnishingExpenses: furn,
        monthlyMortgagePayment: funding.monthlyPayment,
        actualCashInvested: invested,
      };
      rental = calculateRental(rentalInput);
      if (rental.status === "complete" && rental.monthlyCashFlow !== null) {
        const pmt = funding.monthlyPayment;
        rentalScenarios = [
          { key: "rent", label: "שכר דירה נמוך ב-10%", s: { rentChange: "-0.1" } },
          { key: "pmt", label: "החזר משכנתה גבוה ב-10%", s: { paymentIncrease: pmt ? pmt.times("0.1") : 0 } },
          { key: "vac", label: "חודש נוסף בלי שוכר", s: { extraVacantMonths: 1 } },
          { key: "maint", label: "תחזוקה ותיקונים יקרים ב-25%", s: { maintenanceIncrease: "0.25" } },
        ].map((x) => ({ key: x.key, label: x.label, result: calculateRental(applyRentalScenario(rentalInput, x.s)) }));
      }
    }

    const sensitivity =
      funding.requiredMortgage !== null ? sensitivityMatrix(funding.requiredMortgage, ILLUSTRATIVE_RATES, STANDARD_TERMS, maxPayment) : null;

    const discountAmount =
      price?.basePrice && price.finalPrice ? price.basePrice.minus(price.finalPrice.minus(price.parkingAddition ?? d(0))) : null;

    return {
      apt,
      areas,
      title: apartmentTitle(apt, i),
      price,
      discountAmount,
      officialGross: official.gross,
      officialIssues: official.issues,
      effectiveKind: eff.amount ? eff.kind : null,
      effectivePrice: eff.amount,
      discrepancy: comparePrices(price?.finalPrice ?? null, official.gross),
      funding,
      rental,
      rentalScenarios,
      sensitivity,
      marketValue,
      withinMaxPrice:
        eff.amount && profile.maxAffordablePrice ? eff.amount.lte(profile.maxAffordablePrice) : null,
    };
  });

  const selected = apartments.find((a) => a.apt.id === s.selectedApartmentId) ?? apartments[0] ?? null;

  // An entered mortgage amount replaces the calculated one: equity pays the rest of the price first.
  const price = selected?.effectivePrice ?? null;
  const mortgageOverride = maybe(s.schedule.mortgageAmount);
  const equityForSchedule =
    mortgageOverride !== null && price !== null ? D.max(price.minus(mortgageOverride), 0) : (selected?.funding.availableEquityForPurchase ?? null);
  const contractor = buildContractorSchedule({
    price,
    equityForPurchase: equityForSchedule,
    annualIndexRate: percentToFraction(s.schedule.indexRatePercent),
    monthsToDelivery: s.schedule.monthsToDelivery,
  });

  const income = incomeCapacity({ ...capacityInput, targetMortgage: mortgageOverride ?? selected?.funding.requiredMortgage ?? null });

  const cashflow = buildConstructionCashflow({
    tranches: contractor.rows.map((r) => ({ month: r.month, amount: r.fromMortgage })),
    annualRate: percentToFraction(s.finance.ratePercent),
    years: s.finance.years,
    currentRent: s.schedule.currentRent,
    monthsToDelivery: s.schedule.monthsToDelivery,
    mode: s.schedule.repayment,
  });

  return {
    contractor,
    cashflow,
    mortgageForSchedule: contractor.totals.fromMortgage,
    mortgageOverridden: mortgageOverride !== null,
    acquisition,
    vatRate,
    programWarning,
    profile,
    income,
    maxPayment,
    apartments,
    selected,
    rates: ILLUSTRATIVE_RATES,
    terms: STANDARD_TERMS,
    engineVersion: ENGINE_VERSION,
    ruleId: PRICE_TARGET_3_REFERENCE_V1.id,
    ruleVersion: PRICE_TARGET_3_REFERENCE_V1.version,
  };
}
