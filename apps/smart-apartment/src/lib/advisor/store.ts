"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { exampleState } from "../calculator/state";
import type { ClientFinanceForm } from "../calculator/state";
import type { AdvisorClient, AdvisorProject, InventoryUnit, Milestone, RankingWeights, Requirements } from "./types";

let seq = 0;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(seq += 1)}`;

export function blankProject(): AdvisorProject {
  return {
    id: newId("p"),
    name: "",
    city: "",
    developer: "",
    program: "mechir_matara",
    lotteryNumber: "",
    tenderNumber: "",
    developerUrl: "",
    pricingMethod: "price_target_3_reference",
    basePriceNet: "",
    updatedPriceNet: "",
    vatPercent: "18",
    discountPercent: "25",
    discountCap: "600000",
    declaredUnits: "",
    takenUnitIds: [],
    createdAt: new Date().toISOString(),
  };
}

export function blankUnit(projectId: string): InventoryUnit {
  return {
    id: newId("u"),
    projectId,
    plot: "",
    building: "",
    apartment: "",
    floor: "",
    rooms: "",
    mainArea: "",
    balconyArea: "",
    gardenArea: "",
    storageArea: "",
    parkingCount: "",
    direction: "",
    officialPrice: "",
    officialPriceVat: "includes",
    advisorPrice: "",
    provenance: { kind: "manual" },
  };
}

export const DEFAULT_WEIGHTS: RankingWeights = { price: 3, payment: 2, area: 2, floor: 1 };

export function blankRequirements(): Requirements {
  return { minRooms: "", maxRooms: "", maxPrice: "", minFloor: "", maxFloor: "", minMainArea: "", needsParking: false, excludedBuildings: "" };
}

export function blankFinance(): ClientFinanceForm {
  return {
    availableEquity: "",
    additionalEquity: "",
    additionalEquityDate: "",
    monthlyNetIncome: "",
    existingObligations: "",
    desiredPayment: "",
    maxPayment: "",
    ratePercent: "4.5",
    acquisitionExpenses: "",
    financialReserve: "",
    years: "25",
    financingRatioPercent: "75",
    financingRule: "lottery",
    paymentCapPercent: "35",
  };
}

export function blankClient(projectId: string | null): AdvisorClient {
  return {
    id: newId("c"),
    label: "",
    projectId,
    finance: blankFinance(),
    requirements: blankRequirements(),
    weights: { ...DEFAULT_WEIGHTS },
    favorites: [],
    shortlist: [],
    position: "",
    documents: {},
    schedule: [],
    internalNotes: "",
    clientNotes: "",
    hiddenSlides: [],
    createdAt: new Date().toISOString(),
  };
}

/** SYNTHETIC example: a made-up project with 24 apartments and one made-up client. Not real data. */
export function exampleData(): { projects: AdvisorProject[]; units: InventoryUnit[]; clients: AdvisorClient[] } {
  const p: AdvisorProject = {
    ...blankProject(),
    id: "ex-project",
    name: "פרויקט לדוגמה",
    city: "עיר לדוגמה",
    developer: "יזם לדוגמה",
    lotteryNumber: "",
    basePriceNet: "14664",
    updatedPriceNet: "17252",
    declaredUnits: "24",
  };
  const units: InventoryUnit[] = [];
  const dirs = ["צפון-מזרח", "דרום-מערב", "דרום-מזרח", "צפון-מערב"];
  for (const building of ["1", "2"]) {
    for (let floor = 1; floor <= 6; floor++) {
      for (let k = 0; k < 2; k++) {
        const n = (floor - 1) * 2 + k + 1;
        const rooms = floor >= 5 ? (k === 0 ? 5 : 4) : k === 0 ? 4 : 3;
        const main = { 3: 80, 4: 100, 5: 120 }[rooms as 3 | 4 | 5] + (building === "2" ? 2 : 0);
        units.push({
          ...blankUnit(p.id),
          id: `ex-${building}-${n}`,
          plot: "101",
          building,
          apartment: String(n),
          floor: String(floor),
          rooms: String(rooms),
          mainArea: String(main),
          balconyArea: rooms === 3 ? "10" : "12",
          gardenArea: "",
          storageArea: rooms === 3 ? "" : "6",
          parkingCount: rooms === 5 ? "2" : "1",
          direction: dirs[(n + Number(building)) % 4]!,
          provenance: { kind: "example" },
        });
      }
    }
  }
  // A few synthetic "official" prices so the price-source comparison has something to show.
  units[2]!.officialPrice = "1605000";
  units[3]!.officialPrice = "1195000";
  const calc = exampleState().finance;
  const client: AdvisorClient = {
    ...blankClient(p.id),
    id: "ex-client",
    label: "משפחה לדוגמה",
    finance: { ...calc, acquisitionExpenses: "25000" },
    requirements: { ...blankRequirements(), minRooms: "4", needsParking: true },
    position: "9",
    favorites: ["ex-1-3", "ex-2-7", "ex-1-12"],
    shortlist: ["ex-2-7", "ex-1-12", "ex-1-3", "ex-2-5", "ex-1-10", "ex-2-3"],
    documents: { id: true, eligibility: true, lottery: true },
    schedule: exampleSchedule(),
    internalNotes: "הערה פנימית לדוגמה: לא מוצגת ללקוח.",
    clientNotes: "סיכום לדוגמה: מעדיפים קומה גבוהה, לבדוק אישור עקרוני לפני יום הבחירה.",
  };
  return { projects: [p], units, clients: [client] };
}

/** Illustrative milestones for the example only. Real percentages come from the contract. */
export function exampleSchedule(): Milestone[] {
  return [
    { id: newId("m"), label: "חתימת חוזה", percent: "7", date: "" },
    { id: newId("m"), label: "תשלום שני", percent: "13", date: "" },
    { id: newId("m"), label: "שלד", percent: "30", date: "" },
    { id: newId("m"), label: "מסירה", percent: "50", date: "" },
  ];
}

interface AdvisorState {
  projects: AdvisorProject[];
  units: InventoryUnit[];
  clients: AdvisorClient[];
}

interface Actions {
  addProject: () => string;
  updateProject: (id: string, patch: Partial<AdvisorProject>) => void;
  removeProject: (id: string) => void;
  addUnits: (units: InventoryUnit[]) => void;
  updateUnit: (id: string, patch: Partial<InventoryUnit>) => void;
  removeUnits: (ids: string[]) => void;
  toggleTaken: (projectId: string, unitId: string) => void;
  addClient: (projectId: string | null) => string;
  updateClient: (id: string, patch: Partial<AdvisorClient>) => void;
  removeClient: (id: string) => void;
  loadExample: () => void;
  clearAll: () => void;
}

const safeStorage: StateStorage = {
  getItem: (k) => {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    try {
      window.localStorage.setItem(k, v);
    } catch {
      /* storage full or blocked: the session still works, it just is not saved */
    }
  },
  removeItem: (k) => {
    try {
      window.localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  },
};

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
export { toggle as toggleInList };

export const useAdvisor = create<AdvisorState & Actions>()(
  persist(
    (set) => ({
      ...exampleData(),
      addProject: () => {
        const p = blankProject();
        set((s) => ({ projects: [...s.projects, p] }));
        return p.id;
      },
      updateProject: (id, patch) => set((s) => ({ projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      removeProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          units: s.units.filter((u) => u.projectId !== id),
          clients: s.clients.map((c) => (c.projectId === id ? { ...c, projectId: null } : c)),
        })),
      addUnits: (units) => set((s) => ({ units: [...s.units, ...units] })),
      updateUnit: (id, patch) => set((s) => ({ units: s.units.map((u) => (u.id === id ? { ...u, ...patch } : u)) })),
      removeUnits: (ids) =>
        set((s) => ({
          units: s.units.filter((u) => !ids.includes(u.id)),
          clients: s.clients.map((c) => ({ ...c, favorites: c.favorites.filter((x) => !ids.includes(x)), shortlist: c.shortlist.filter((x) => !ids.includes(x)) })),
        })),
      toggleTaken: (projectId, unitId) =>
        set((s) => ({ projects: s.projects.map((p) => (p.id === projectId ? { ...p, takenUnitIds: toggle(p.takenUnitIds, unitId) } : p)) })),
      addClient: (projectId) => {
        const c = blankClient(projectId);
        set((s) => ({ clients: [...s.clients, c] }));
        return c.id;
      },
      updateClient: (id, patch) => set((s) => ({ clients: s.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      removeClient: (id) => set((s) => ({ clients: s.clients.filter((c) => c.id !== id) })),
      loadExample: () => set(exampleData()),
      clearAll: () => set({ projects: [], units: [], clients: [] }),
    }),
    {
      name: "makesense-advisor-v1",
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ projects: s.projects, units: s.units, clients: s.clients }),
    },
  ),
);
