import type { HousingProgramId, VatStatus } from "@/engine";
import type { ClientFinanceForm } from "../calculator/state";

/**
 * Advisor workspace data (M2–M4). Stored only in this browser (localStorage) until production
 * security is approved (M5). Synthetic data only. Numbers are strings: "" = not entered, never 0.
 */

export interface AdvisorProject {
  id: string;
  name: string;
  city: string;
  developer: string;
  program: HousingProgramId;
  lotteryNumber: string;
  tenderNumber: string;
  /** https only; validated before it is shown in the iframe. */
  developerUrl: string;
  pricingMethod: "price_target_3_reference" | "official_only";
  basePriceNet: string;
  updatedPriceNet: string;
  vatPercent: string;
  discountPercent: string;
  discountCap: string;
  /** Declared totals (e.g. from the G4 cover page), for reconciliation after import. */
  declaredUnits: string;
  /** Unit ids marked as taken on selection day (availability). */
  takenUnitIds: string[];
  createdAt: string;
}

export type UnitSourceKind = "manual" | "g4_pdf" | "paste" | "example";

export interface UnitProvenance {
  kind: UnitSourceKind;
  fileName?: string;
  page?: number;
  row?: number;
}

export interface InventoryUnit {
  id: string;
  projectId: string;
  plot: string;
  building: string;
  apartment: string;
  floor: string;
  rooms: string;
  mainArea: string;
  balconyArea: string;
  gardenArea: string;
  storageArea: string;
  parkingCount: string;
  direction: string;
  officialPrice: string;
  officialPriceVat: VatStatus;
  /** Price the advisor confirmed (VAT-inclusive). Takes priority over the official and calculated prices. */
  advisorPrice: string;
  provenance: UnitProvenance;
}

export const UNIT_FIELDS = [
  "plot",
  "building",
  "apartment",
  "floor",
  "rooms",
  "mainArea",
  "balconyArea",
  "gardenArea",
  "storageArea",
  "parkingCount",
  "direction",
  "officialPrice",
] as const;
export type UnitField = (typeof UNIT_FIELDS)[number];

export const UNIT_FIELD_LABELS: Record<UnitField, string> = {
  plot: "מגרש",
  building: "בניין",
  apartment: "מס׳ דירה",
  floor: "קומה",
  rooms: "חדרים",
  mainArea: "שטח עיקרי",
  balconyArea: "מרפסת",
  gardenArea: "גינה",
  storageArea: "מחסן",
  parkingCount: "חניות",
  direction: "כיווני אוויר",
  officialPrice: "מחיר רשמי",
};

/** Fields kept as text (identifiers such as "23A" or "0+1"); everything else is numeric. */
export const TEXT_FIELDS: UnitField[] = ["plot", "building", "apartment", "floor", "direction"];

export interface Requirements {
  minRooms: string;
  maxRooms: string;
  maxPrice: string;
  minFloor: string;
  maxFloor: string;
  minMainArea: string;
  needsParking: boolean;
  excludedBuildings: string;
}

/** Relative importance 0–5 of each ranking criterion. */
export interface RankingWeights {
  price: number;
  payment: number;
  area: number;
  floor: number;
}

export interface Milestone {
  id: string;
  label: string;
  percent: string;
  date: string;
}

export const DOCUMENTS = [
  { key: "id", label: "תעודות זהות וספחים" },
  { key: "eligibility", label: "תעודת זכאות בתוקף" },
  { key: "lottery", label: "אישור זכייה בהגרלה" },
  { key: "equity", label: "אישור יתרות / הון עצמי" },
  { key: "approval", label: "אישור עקרוני למשכנתה" },
  { key: "payslips", label: "תלושי שכר אחרונים" },
  { key: "bank", label: "דפי חשבון בנק" },
  { key: "payment", label: "אמצעי תשלום למקדמה" },
] as const;
export type DocumentKey = (typeof DOCUMENTS)[number]["key"];

export interface AdvisorClient {
  id: string;
  /** A label, not a real name, until production security is approved. */
  label: string;
  projectId: string | null;
  finance: ClientFinanceForm;
  requirements: Requirements;
  weights: RankingWeights;
  favorites: string[];
  /** Ordered selection-day list. */
  shortlist: string[];
  /** Selection order number (מיקום בבחירה). */
  position: string;
  documents: Partial<Record<DocumentKey, boolean>>;
  schedule: Milestone[];
  /** Internal advisor notes. Never shown in the presentation. */
  internalNotes: string;
  /** Notes the advisor chooses to show the client in the presentation. */
  clientNotes: string;
  /** Presentation slides the advisor hid for this client. */
  hiddenSlides: SlideKey[];
  createdAt: string;
}

export const PRESENTATION_SLIDES = [
  { key: "summary", label: "תמונת מצב" },
  { key: "ranked", label: "הדירות המתאימות" },
  { key: "compare", label: "השוואת מועדפים" },
  { key: "shortlist", label: "רשימה ליום הבחירה" },
  { key: "schedule", label: "לוח תשלומים" },
  { key: "documents", label: "מסמכים ליום הבחירה" },
  { key: "notes", label: "סיכום" },
] as const;
export type SlideKey = (typeof PRESENTATION_SLIDES)[number]["key"];
