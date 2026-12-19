import {
  assessSuitability,
  calculateFundingPlan,
  calculatePriceTarget,
  comparePrices,
  maybe,
  parseFloor,
  percentToFraction,
  PRICE_TARGET_3_REFERENCE_V1,
  rankApartments,
  resolveEffectivePrice,
  STANDARD_TERMS,
  toGrossPrice,
  type Dec,
  type EffectivePrice,
  type FundingPlanResult,
  type PriceDiscrepancy,
  type PriceRecord,
  type PriceTargetResult,
  type RankedItem,
  type SuitabilityResult,
  LOTTERY_EQUITY_RULE,
} from "@/engine";
import type { AdvisorClient, AdvisorProject, InventoryUnit } from "./types";

/** The advisor UI never calculates: every number comes from the engine through this file. */

export interface UnitDerived {
  unit: InventoryUnit;
  title: string;
  formula: PriceTargetResult | null;
  officialGross: Dec | null;
  effective: EffectivePrice;
  discrepancy: PriceDiscrepancy | null;
  floorNum: Dec | null;
}

export function unitTitle(u: InventoryUnit): string {
  const parts = [u.building && `בניין ${u.building}`, u.apartment && `דירה ${u.apartment}`].filter(Boolean);
  return parts.length ? parts.join(" · ") : "דירה ללא מספר";
}

export function deriveUnit(p: AdvisorProject, u: InventoryUnit): UnitDerived {
  const vatRate = percentToFraction(p.vatPercent);
  const formula =
    p.pricingMethod === "price_target_3_reference"
      ? calculatePriceTarget({
          rule: PRICE_TARGET_3_REFERENCE_V1,
          basePricePerSqm: { value: p.basePriceNet, vatStatus: "excludes" },
          updatedPricePerSqm: { value: p.updatedPriceNet, vatStatus: "excludes" },
          vatRate,
          discountRate: percentToFraction(p.discountPercent),
          discountCap: p.discountCap,
          apartment: {
            mainArea: u.mainArea,
            balconyArea: u.balconyArea,
            // Missing balcony/storage/parking stay missing (the formula price is then incomplete).
            // A G4 lists a garden only where one exists, so an empty garden cell means no garden.
            gardenArea: u.gardenArea || "0",
            storageArea: u.storageArea,
            parkingCount: u.parkingCount,
          },
        })
      : null;
  const records: PriceRecord[] = [];
  if (maybe(u.advisorPrice) !== null) records.push({ kind: "advisor_confirmed", price: { value: u.advisorPrice, vatStatus: "includes" }, verification: "verified" });
  if (maybe(u.officialPrice) !== null) records.push({ kind: "official_g4", price: { value: u.officialPrice, vatStatus: u.officialPriceVat }, verification: "unverified" });
  if (formula?.finalPrice) records.push({ kind: "calculated", price: { value: formula.finalPrice, vatStatus: "includes" }, verification: "unverified", ruleVersion: formula.ruleVersion });
  const officialGross = toGrossPrice({ value: u.officialPrice, vatStatus: u.officialPriceVat }, vatRate, "officialPrice").gross;
  return {
    unit: u,
    title: unitTitle(u),
    formula,
    officialGross,
    effective: resolveEffectivePrice(records, null, vatRate),
    discrepancy: comparePrices(formula?.finalPrice ?? null, officialGross),
    floorNum: parseFloor(u.floor),
  };
}

export interface ClientUnit extends UnitDerived {
  funding: FundingPlanResult;
  suitability: SuitabilityResult;
  rank: RankedItem;
}

export interface ClientAnalysis {
  profile: FundingPlanResult;
  /** All units of the client's project, ordered by ranking (passing first, best score first). */
  rows: ClientUnit[];
  byId: Map<string, ClientUnit>;
}

export function analyseClient(c: AdvisorClient, p: AdvisorProject | null, units: InventoryUnit[]): ClientAnalysis {
  const f = c.finance;
  const base = {
    availableEquity: f.availableEquity,
    additionalExpectedEquity: f.additionalEquity,
    additionalEquityDate: f.additionalEquityDate || null,
    acquisitionExpenses: f.acquisitionExpenses,
    financialReserve: f.financialReserve,
    monthlyNetIncome: f.monthlyNetIncome,
    existingMonthlyObligations: f.existingObligations,
    desiredMonthlyPayment: f.desiredPayment,
    maxMonthlyPayment: f.maxPayment,
    annualRate: percentToFraction(f.ratePercent),
    years: f.years,
    assumedMaxFinancingRatio: percentToFraction(f.financingRatioPercent),
    equityRule: (f.financingRule ?? "lottery") === "lottery" ? LOTTERY_EQUITY_RULE : null,
    terms: STANDARD_TERMS,
  };
  const profile = calculateFundingPlan({ ...base, purchasePrice: null });
  if (!p) return { profile, rows: [], byId: new Map() };
  const maxPmt = maybe(f.maxPayment);
  const desired = maybe(f.desiredPayment);
  const pre = units
    .filter((u) => u.projectId === p.id)
    .map((u) => {
      const d = deriveUnit(p, u);
      const funding = calculateFundingPlan({ ...base, purchasePrice: d.effective.amount });
      return { ...d, funding, suitability: assessSuitability(funding, maxPmt, desired) };
    });
  const ranking = rankApartments(
    pre.map((x) => ({
      id: x.unit.id,
      price: x.effective.amount,
      monthlyPayment: x.funding.monthlyPayment,
      mainArea: maybe(x.unit.mainArea),
      floor: x.floorNum,
      rooms: maybe(x.unit.rooms),
      parkingCount: maybe(x.unit.parkingCount),
      building: x.unit.building,
    })),
    c.requirements,
    c.weights,
  );
  const preById = new Map(pre.map((x) => [x.unit.id, x]));
  const rows = ranking.map((r) => ({ ...preById.get(r.id)!, rank: r }));
  return { profile, rows, byId: new Map(rows.map((r) => [r.unit.id, r])) };
}
