import { buildPaymentSchedule, maybe, SELECTION_RISK_LABELS, simulateSelection, SUITABILITY_LABELS, type Dec, type SuitabilityStatus } from "@/engine";
import { fmtILS, fmtRatio, fmtSqm } from "../format";
import { analyseClient, type ClientUnit } from "./derive";
import { DOCUMENTS, PRESENTATION_SLIDES, type AdvisorClient, type AdvisorProject, type InventoryUnit, type SlideKey } from "./types";

/**
 * What the client sees. Built from an explicit allow-list of fields, already formatted as text:
 * internal notes, provenance, other clients and raw form data never enter this object.
 */
export interface PresentationUnit {
  id: string;
  title: string;
  rooms: string;
  floor: string;
  area: string;
  direction: string;
  price: string;
  mortgage: string;
  payment: string;
  financingRatio: string;
  suitability: string;
  suitabilityStatus: SuitabilityStatus;
  taken: boolean;
}

export interface PresentationModel {
  clientLabel: string;
  projectName: string;
  slides: { key: SlideKey; label: string }[];
  summary: { label: string; value: string }[];
  ranked: PresentationUnit[];
  favorites: PresentationUnit[];
  shortlist: PresentationUnit[];
  nextChoice: string | null;
  selectionRisk: string;
  schedule: { label: string; date: string; percent: string; amount: string; fromEquity: string; fromMortgage: string }[];
  scheduleNote: string | null;
  scheduleFor: string | null;
  documents: { label: string; ready: boolean }[];
  clientNotes: string;
  verification: string;
}

const pct = (v: Dec | null) => (v === null ? "—" : `${v.toString()}%`);

function toUnit(r: ClientUnit, taken: Set<string>): PresentationUnit {
  return {
    id: r.unit.id,
    title: r.title,
    rooms: r.unit.rooms || "—",
    floor: r.unit.floor || "—",
    area: fmtSqm(maybe(r.unit.mainArea)),
    direction: r.unit.direction || "—",
    price: fmtILS(r.effective.amount),
    mortgage: fmtILS(r.funding.requiredMortgage),
    payment: fmtILS(r.funding.monthlyPayment),
    financingRatio: fmtRatio(r.funding.loanToPrice),
    suitability: SUITABILITY_LABELS[r.suitability.status],
    suitabilityStatus: r.suitability.status,
    taken: taken.has(r.unit.id),
  };
}

export function buildPresentationModel(c: AdvisorClient, p: AdvisorProject | null, units: InventoryUnit[]): PresentationModel {
  const a = analyseClient(c, p, units);
  const taken = new Set(p?.takenUnitIds ?? []);
  const pick = (ids: string[]) => ids.map((id) => a.byId.get(id)).filter((x): x is ClientUnit => !!x).map((x) => toUnit(x, taken));
  const sim = simulateSelection({ shortlist: c.shortlist, taken: [...taken], position: maybe(c.position) ? Number(c.position) : null });
  const target = (sim.nextChoice && a.byId.get(sim.nextChoice)) || (c.shortlist[0] && a.byId.get(c.shortlist[0])) || null;
  const sched = target ? buildPaymentSchedule(target.effective.amount, target.funding.availableEquityForPurchase, c.schedule) : null;
  const hidden = new Set(c.hiddenSlides ?? []);
  return {
    clientLabel: c.label,
    projectName: p?.name ?? "",
    slides: PRESENTATION_SLIDES.filter((s) => !hidden.has(s.key)).map((s) => ({ key: s.key, label: s.label })),
    summary: [
      { label: "מחיר דירה מרבי משוער", value: fmtILS(a.profile.maxAffordablePrice) },
      { label: "הון עצמי זמין לרכישה", value: fmtILS(a.profile.availableEquityForPurchase) },
      { label: "משכנתה מרבית לפי ההחזר", value: fmtILS(a.profile.maxAffordableMortgage) },
      { label: "החזר חודשי מרבי", value: fmtILS(maybe(c.finance.maxPayment)) },
    ],
    ranked: a.rows.filter((r) => r.rank.passes).slice(0, 8).map((r) => toUnit(r, taken)),
    favorites: pick(c.favorites),
    shortlist: pick(c.shortlist),
    nextChoice: sim.nextChoice ? (a.byId.get(sim.nextChoice)?.title ?? null) : null,
    selectionRisk: SELECTION_RISK_LABELS[sim.risk],
    schedule: (sched?.rows ?? []).map((r) => ({
      label: r.label,
      date: r.date,
      percent: pct(r.percent),
      amount: fmtILS(r.amount),
      fromEquity: fmtILS(r.fromEquity),
      fromMortgage: fmtILS(r.fromMortgage),
    })),
    scheduleNote: sched && sched.issues.length ? sched.issues.map((i) => i.message).join(" ") : null,
    scheduleFor: target?.title ?? null,
    documents: DOCUMENTS.map((d) => ({ label: d.label, ready: !!c.documents[d.key] })),
    clientNotes: c.clientNotes,
    verification: a.profile.financingVerificationMessage,
  };
}
