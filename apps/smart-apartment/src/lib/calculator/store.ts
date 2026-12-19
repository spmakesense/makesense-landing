"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  blankAcquisition,
  blankSchedule,
  defaultReportOptions,
  blankApartment,
  blankDefaults,
  blankNotes,
  emptyState,
  exampleState,
  NOTES_MAX_LENGTH,
  type AcquisitionForm,
  type ReportPart,
  type ScheduleForm,
  type ApartmentTypeForm,
  type CalculatorState,
  type DefaultsForm,
  type FinanceForm,
  type NotesForm,
  type ProjectForm,
  type RentalForm,
} from "./state";

/** The page has two parts: setup (data entry) and results (the report's data). Not persisted. */
export type PagePart = "setup" | "results";

/** Part 1 is shown as a questionnaire (one question at a time) or as the full form. The choice is remembered. */
export type SetupView = "wizard" | "form";

interface Actions {
  part: PagePart;
  setPart: (p: PagePart) => void;
  setupView: SetupView;
  setSetupView: (v: SetupView) => void;
  wizardStep: number;
  setWizardStep: (n: number) => void;
  /** Adds an apartment type with this room count, or removes the types that have it. */
  toggleRooms: (rooms: string) => void;
  setNotes: (k: keyof NotesForm, v: string) => void;
  setProject: <K extends keyof ProjectForm>(k: K, v: ProjectForm[K]) => void;
  setDefault: <K extends keyof DefaultsForm>(k: K, v: DefaultsForm[K]) => void;
  setFinance: <K extends keyof FinanceForm>(k: K, v: FinanceForm[K]) => void;
  setAcquisition: (k: keyof AcquisitionForm, v: string) => void;
  setSchedule: <K extends keyof ScheduleForm>(k: K, v: ScheduleForm[K]) => void;
  setReportPart: (k: ReportPart, on: boolean) => void;
  setRental: <K extends keyof RentalForm>(k: K, v: RentalForm[K]) => void;
  setApartment: <K extends keyof ApartmentTypeForm>(id: string, k: K, v: ApartmentTypeForm[K]) => void;
  addApartment: () => void;
  removeApartment: (id: string) => void;
  selectApartment: (id: string) => void;
  loadExample: () => void;
  clearAll: () => void;
}

/** Browser storage is a per-visitor convenience only (draft); it may be unavailable. */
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
      /* ignore */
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

export const useCalculator = create<CalculatorState & Actions>()(
  persist(
    (set) => ({
      ...exampleState(),
      part: "setup" as PagePart,
      setPart: (part) => set({ part }),
      setupView: "wizard" as SetupView,
      setSetupView: (setupView) => set({ setupView }),
      wizardStep: 0,
      setWizardStep: (wizardStep) => set({ wizardStep }),
      toggleRooms: (rooms) =>
        set((s) => {
          if (s.apartments.some((a) => a.rooms.trim() === rooms)) {
            const apartments = s.apartments.filter((a) => a.rooms.trim() !== rooms);
            const selectedApartmentId = apartments.some((a) => a.id === s.selectedApartmentId) ? s.selectedApartmentId : (apartments[0]?.id ?? null);
            return { apartments, selectedApartmentId };
          }
          const apartments = [...s.apartments, blankApartment(rooms, `${rooms} חדרים`)].sort(
            (a, b) => (Number(a.rooms) || 99) - (Number(b.rooms) || 99),
          );
          return { apartments, selectedApartmentId: s.selectedApartmentId ?? apartments[0]!.id };
        }),
      setProject: (k, v) => set((s) => ({ project: { ...s.project, [k]: v } })),
      setDefault: (k, v) => set((s) => ({ defaults: { ...s.defaults, [k]: v } })),
      setFinance: (k, v) => set((s) => ({ finance: { ...s.finance, [k]: v } })),
      setSchedule: (k, v) => set((s) => ({ schedule: { ...s.schedule, [k]: v } })),
      setReportPart: (k, on) => set((s) => ({ reportOptions: { ...s.reportOptions, [k]: on } })),
      setAcquisition: (k, v) => set((s) => ({ acquisition: { ...s.acquisition, [k]: v } })),
      setRental: (k, v) => set((s) => ({ rental: { ...s.rental, [k]: v } })),
      setApartment: (id, k, v) =>
        set((s) => ({ apartments: s.apartments.map((a) => (a.id === id ? { ...a, [k]: v } : a)) })),
      addApartment: () =>
        set((s) => {
          const a = blankApartment("", "");
          return { apartments: [...s.apartments, a] };
        }),
      removeApartment: (id) =>
        set((s) => {
          const apartments = s.apartments.filter((a) => a.id !== id);
          const selectedApartmentId = s.selectedApartmentId === id ? (apartments[0]?.id ?? null) : s.selectedApartmentId;
          return { apartments, selectedApartmentId };
        }),
      selectApartment: (id) => set({ selectedApartmentId: id }),
      setNotes: (k, v) => set((s) => ({ notes: { ...s.notes, [k]: v.slice(0, NOTES_MAX_LENGTH) } })),
      // Loading the example replaces the numbers but keeps the visitor's own notes.
      loadExample: () => set((s) => ({ ...exampleState(), notes: s.notes })),
      clearAll: () => set(emptyState()),
    }),
    {
      name: "makesense-calculator-v1",
      skipHydration: true,
      version: 9,
      // v1 drafts had no shared defaults and stored "0" for an unset balcony/storage. Keep their values as
      // per-type overrides and add empty defaults, so nothing the visitor entered changes meaning.
      // v2 drafts had no notes. v3 drafts had one purchase-costs total: it moves to "other".
      migrate: (persisted, version) => {
        let s = (persisted ?? {}) as Partial<CalculatorState>;
        if (version < 2) s = { ...s, defaults: blankDefaults() };
        if (version < 3) s = { ...s, notes: blankNotes() };
        if (version < 4) {
          const old = (s.finance as unknown as { acquisitionExpenses?: string } | undefined)?.acquisitionExpenses ?? "";
          s = { ...s, acquisition: { ...blankAcquisition(), other: old } };
        }
        if (version < 5) s = { ...s, schedule: blankSchedule(), reportOptions: defaultReportOptions() };
        // v5 schedules had no rent, mortgage amount or repayment mode.
        if (version < 6) s = { ...s, schedule: { ...blankSchedule(), ...(s.schedule ?? {}) } };
        // v6 drafts had only a financing percentage: the lottery tiers become the default.
        if (version < 7 && s.finance) s = { ...s, finance: { ...s.finance, financingRule: "lottery" } };
        // v7 drafts had no repayment cap: 35% of disposable income.
        if (version < 8 && s.finance) s = { ...s, finance: { ...s.finance, paymentCapPercent: "35" } };
        // v8 drafts could choose the program and pricing method. The public calculator now always
        // prices by the per-sqm reference rule, and the hidden project details are cleared.
        if (version < 9 && s.project)
          s = {
            ...s,
            project: {
              ...s.project,
              program: "mechir_matara",
              pricingMethod: "price_target_3_reference",
              priceSource: "",
              projectName: "",
              neighborhood: "",
              developer: "",
              tenderNumber: "",
              complexNumber: "",
              subsidizedCount: "",
            },
          };
        return s as CalculatorState;
      },
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({
        isExample: s.isExample,
        project: s.project,
        defaults: s.defaults,
        apartments: s.apartments,
        finance: s.finance,
        acquisition: s.acquisition,
        schedule: s.schedule,
        reportOptions: s.reportOptions,
        rental: s.rental,
        notes: s.notes,
        selectedApartmentId: s.selectedApartmentId,
        setupView: s.setupView,
      }),
    },
  ),
);
