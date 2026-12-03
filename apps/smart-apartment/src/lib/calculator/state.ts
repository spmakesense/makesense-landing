import type { HousingProgramId } from "@/engine";
import type { VatStatus } from "@/engine";

/** Raw form state. Every numeric field is the string the user typed; "" = not entered (never 0). */
export interface ApartmentTypeForm {
  id: string;
  label: string;
  rooms: string;
  mainArea: string;
  balconyArea: string;
  gardenArea: string;
  storageArea: string;
  parkingCount: string;
  officialPrice: string;
  officialPriceVat: VatStatus;
  marketValue: string;
  monthlyRent: string;
}

export interface ProjectForm {
  program: HousingProgramId;
  pricingMethod: "price_target_3_reference" | "official_only";
  lotteryNumber: string;
  city: string;
  neighborhood: string;
  projectName: string;
  developer: string;
  tenderNumber: string;
  complexNumber: string;
  subsidizedCount: string;
  selectionPosition: string;
  grantAmount: string;
  grantVerified: boolean;
  basePriceNet: string;
  updatedPriceNet: string;
  vatPercent: string;
  discountPercent: string;
  discountCap: string;
  priceSource: string;
}

export interface FinanceForm {
  availableEquity: string;
  additionalEquity: string;
  additionalEquityDate: string;
  monthlyNetIncome: string;
  existingObligations: string;
  desiredPayment: string;
  maxPayment: string;
  ratePercent: string;
  acquisitionExpenses: string;
  financialReserve: string;
  years: string;
  financingRatioPercent: string;
}

export interface RentalForm {
  vacantMonths: string;
  /** Monthly amounts in the UI; converted to annual for the engine. */
  maintenance: string;
  insurance: string;
  management: string;
  buildingFees: string;
  repairsReserve: string;
  taxes: string;
  other: string;
  renovation: string;
  furnishing: string;
}

export interface CalculatorState {
  isExample: boolean;
  project: ProjectForm;
  apartments: ApartmentTypeForm[];
  finance: FinanceForm;
  rental: RentalForm;
  selectedApartmentId: string | null;
}

let counter = 0;
export function newApartmentId(): string {
  counter += 1;
  return `apt-${Date.now().toString(36)}-${counter}`;
}

export function blankApartment(rooms = "", label = ""): ApartmentTypeForm {
  return {
    id: newApartmentId(),
    label,
    rooms,
    mainArea: "",
    balconyArea: "0",
    gardenArea: "0",
    storageArea: "0",
    parkingCount: "0",
    officialPrice: "",
    officialPriceVat: "includes",
    marketValue: "",
    monthlyRent: "",
  };
}

/**
 * SYNTHETIC example data, clearly labelled in the UI.
 * Net prices per sqm are the exact net equivalents of reference Example A
 * (17,303.52 / 1.18 = 14,664; 20,357.36 / 1.18 = 17,252).
 * Rents are intentionally left empty — the app never invents rental market values.
 */
export function exampleState(): CalculatorState {
  return {
    isExample: true,
    project: {
      program: "mechir_matara",
      pricingMethod: "price_target_3_reference",
      lotteryNumber: "",
      city: "",
      neighborhood: "",
      projectName: "פרויקט לדוגמה",
      developer: "",
      tenderNumber: "",
      complexNumber: "",
      subsidizedCount: "",
      selectionPosition: "",
      grantAmount: "",
      grantVerified: false,
      basePriceNet: "14664",
      updatedPriceNet: "17252",
      vatPercent: "18",
      discountPercent: "25",
      discountCap: "500000",
      priceSource: "נתוני דוגמה סינתטיים",
    },
    apartments: [
      { ...blankApartment("3", "3 חדרים"), id: "ex-3", mainArea: "80", balconyArea: "12", storageArea: "5", parkingCount: "1" },
      { ...blankApartment("4", "4 חדרים"), id: "ex-4", mainArea: "100", balconyArea: "12", storageArea: "6", parkingCount: "1" },
      { ...blankApartment("5", "5 חדרים"), id: "ex-5", mainArea: "120", balconyArea: "14", storageArea: "6", parkingCount: "2" },
    ],
    finance: {
      availableEquity: "500000",
      additionalEquity: "",
      additionalEquityDate: "",
      monthlyNetIncome: "24000",
      existingObligations: "0",
      desiredPayment: "6500",
      maxPayment: "7500",
      ratePercent: "4.5",
      acquisitionExpenses: "25000",
      financialReserve: "40000",
      years: "25",
      financingRatioPercent: "75",
    },
    rental: {
      vacantMonths: "1",
      maintenance: "",
      insurance: "",
      management: "",
      buildingFees: "",
      repairsReserve: "",
      taxes: "",
      other: "",
      renovation: "",
      furnishing: "",
    },
    selectedApartmentId: "ex-4",
  };
}

export function emptyState(): CalculatorState {
  const s = exampleState();
  const blank = (o: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? "" : v]));
  const apts = [blankApartment("3", "3 חדרים"), blankApartment("4", "4 חדרים"), blankApartment("5", "5 חדרים")];
  return {
    isExample: false,
    project: {
      ...(blank(s.project as unknown as Record<string, unknown>) as unknown as ProjectForm),
      program: "mechir_matara",
      pricingMethod: "price_target_3_reference",
      vatPercent: "18",
      discountPercent: "25",
      discountCap: "500000",
      grantVerified: false,
    },
    apartments: apts,
    finance: { ...(blank(s.finance as unknown as Record<string, unknown>) as unknown as FinanceForm), years: "25", ratePercent: "4.5", financingRatioPercent: "75" },
    rental: { ...(blank(s.rental as unknown as Record<string, unknown>) as unknown as RentalForm), vacantMonths: "1" },
    selectedApartmentId: apts[1]!.id,
  };
}
