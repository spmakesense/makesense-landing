import type { HousingProgramId } from "@/engine";
import type { VatStatus } from "@/engine";
import { ACQUISITION_CATEGORIES, type AcquisitionKey } from "@/engine";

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
  financialReserve: string;
  years: string;
  financingRatioPercent: string;
  /** "lottery" = the advisor's tiered minimum-equity rule (CALCULATIONS.md §13); "ratio" = one financing percentage. */
  financingRule: "lottery" | "ratio";
  /** Repayment cap as a percentage of disposable income (income − obligations). Default 35, at most 40. */
  paymentCapPercent: string;
}

/** Advisor client profiles keep one purchase-costs total. */
export type ClientFinanceForm = FinanceForm & { acquisitionExpenses: string };

/** Purchase costs by category (one-time). "" = not entered. The total is computed in the engine. */
export type AcquisitionForm = Record<AcquisitionKey, string>;

export function blankAcquisition(): AcquisitionForm {
  return Object.fromEntries(ACQUISITION_CATEGORIES.map((c) => [c.key, ""])) as AcquisitionForm;
}

/** Contractor payment schedule inputs (illustration). */
export interface ScheduleForm {
  /** Estimated annual construction-input index change, in percent. "" = not entered. */
  indexRatePercent: string;
  monthsToDelivery: string;
  /** Monthly rent the household pays today. "" = not entered (the chart shows the mortgage only). */
  currentRent: string;
  /** Mortgage amount entered by the advisor. "" = use the calculated required mortgage. */
  mortgageAmount: string;
  /** Repayment during construction: full Spitzer per tranche, or interest only until delivery. */
  repayment: "full" | "interest";
}

export function blankSchedule(): ScheduleForm {
  return { indexRatePercent: "", monthsToDelivery: "36", currentRent: "", mortgageAmount: "", repayment: "full" };
}

/** Which comparisons go into the summary report. The cover, summary, advisor and assumptions are always included. */
export const REPORT_PARTS = [
  { key: "prices", label: "השוואת מחירים" },
  { key: "mortgage", label: "משכנתה והחזר חודשי" },
  { key: "affordability", label: "איזו דירה אפשר לקנות" },
  { key: "schedule", label: "לוח תשלומים והצמדה" },
  { key: "rental", label: "תשואה ושכירות" },
  { key: "checklist", label: "הכנה ליום הבחירה" },
  { key: "notes", label: "הערות וסיכום פגישה" },
] as const;
export type ReportPart = (typeof REPORT_PARTS)[number]["key"];
export type ReportOptions = Record<ReportPart, boolean>;

export function defaultReportOptions(): ReportOptions {
  return Object.fromEntries(REPORT_PARTS.map((p) => [p.key, true])) as ReportOptions;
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

/**
 * Values entered once for the whole project. Apartment types inherit them
 * unless a type has its own value (an empty apartment field means "use the default").
 */
export interface DefaultsForm {
  balconyArea: string;
  storageArea: string;
  /** Main area by number of rooms. */
  area3: string;
  area4: string;
  area5: string;
  area6: string;
}

export const DEFAULT_AREA_ROOMS = ["3", "4", "5", "6"] as const;
export type DefaultAreaRooms = (typeof DEFAULT_AREA_ROOMS)[number];

export function blankDefaults(): DefaultsForm {
  return { balconyArea: "", storageArea: "", area3: "", area4: "", area5: "", area6: "" };
}

/** The default main area for a room count, or "" when there is none. Rooms such as "4.5" have no default. */
export function defaultAreaFor(d: DefaultsForm, rooms: string): string {
  const r = rooms.trim();
  return (DEFAULT_AREA_ROOMS as readonly string[]).includes(r) ? d[`area${r as DefaultAreaRooms}`] : "";
}

/** Areas actually used for an apartment type: its own value, otherwise the shared default. */
export function resolvedAreas(a: ApartmentTypeForm, d: DefaultsForm) {
  const pick = (own: string, fallback: string) => (own.trim() !== "" ? own : fallback);
  return {
    mainArea: pick(a.mainArea, defaultAreaFor(d, a.rooms)),
    balconyArea: pick(a.balconyArea, d.balconyArea),
    storageArea: pick(a.storageArea, d.storageArea),
  };
}

/** Free-text notes. Stored only in this browser and printed in the report; never sent anywhere. */
export interface NotesForm {
  notes: string;
  meetingSummary: string;
}

export const NOTES_MAX_LENGTH = 4000;

export function blankNotes(): NotesForm {
  return { notes: "", meetingSummary: "" };
}

export interface CalculatorState {
  isExample: boolean;
  project: ProjectForm;
  defaults: DefaultsForm;
  apartments: ApartmentTypeForm[];
  finance: FinanceForm;
  acquisition: AcquisitionForm;
  schedule: ScheduleForm;
  reportOptions: ReportOptions;
  rental: RentalForm;
  notes: NotesForm;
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
    balconyArea: "",
    gardenArea: "0",
    storageArea: "",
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
      discountCap: "600000",
      priceSource: "נתוני דוגמה סינתטיים",
    },
    // Synthetic shared defaults, entered once and inherited by every apartment type.
    defaults: { balconyArea: "12", storageArea: "6", area3: "80", area4: "100", area5: "120", area6: "140" },
    apartments: [
      { ...blankApartment("3", "3 חדרים"), id: "ex-3", parkingCount: "1" },
      { ...blankApartment("4", "4 חדרים"), id: "ex-4", parkingCount: "1" },
      { ...blankApartment("5", "5 חדרים"), id: "ex-5", parkingCount: "2" },
      { ...blankApartment("6", "6 חדרים"), id: "ex-6", parkingCount: "2" },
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
      financialReserve: "40000",
      years: "25",
      financingRatioPercent: "75",
      financingRule: "lottery",
      paymentCapPercent: "35",
    },
    // Synthetic assumption: 3% a year, 36 months to delivery.
    schedule: { indexRatePercent: "3", monthsToDelivery: "36", currentRent: "5500", mortgageAmount: "", repayment: "full" },
    reportOptions: defaultReportOptions(),
    // Synthetic purchase costs, 25,000 in total.
    acquisition: { ...blankAcquisition(), lawyer: "8000", developerLegal: "5000", appraisal: "2000", bankFees: "1000", advisor: "6000", purchaseTax: "0", other: "3000" },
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
    notes: blankNotes(),
    selectedApartmentId: "ex-4",
  };
}

export function emptyState(): CalculatorState {
  const s = exampleState();
  const blank = (o: Record<string, unknown>) =>
    Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? "" : v]));
  const apts = DEFAULT_AREA_ROOMS.map((r) => blankApartment(r, `${r} חדרים`));
  return {
    isExample: false,
    project: {
      ...(blank(s.project as unknown as Record<string, unknown>) as unknown as ProjectForm),
      program: "mechir_matara",
      pricingMethod: "price_target_3_reference",
      vatPercent: "18",
      discountPercent: "25",
      discountCap: "600000",
      grantVerified: false,
    },
    defaults: blankDefaults(),
    apartments: apts,
    finance: { ...(blank(s.finance as unknown as Record<string, unknown>) as unknown as FinanceForm), years: "25", ratePercent: "4.5", financingRatioPercent: "75", financingRule: "lottery", paymentCapPercent: "35" },
    acquisition: blankAcquisition(),
    schedule: blankSchedule(),
    reportOptions: defaultReportOptions(),
    rental: { ...(blank(s.rental as unknown as Record<string, unknown>) as unknown as RentalForm), vacantMonths: "1" },
    notes: blankNotes(),
    selectedApartmentId: apts[1]!.id,
  };
}
