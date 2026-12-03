import { D, maybe, type Dec } from "../money";

/** One apartment as seen by the ranking. Missing values are null, never 0. */
export interface RankInput {
  id: string;
  price: Dec | null;
  monthlyPayment: Dec | null;
  mainArea: Dec | null;
  /** Numeric floor if it could be parsed ("0+1" → 0, "קרקע" → 0). */
  floor: Dec | null;
  rooms: Dec | null;
  parkingCount: Dec | null;
  building: string;
}

export interface HardRequirements {
  minRooms?: string | null;
  maxRooms?: string | null;
  maxPrice?: string | null;
  minFloor?: string | null;
  maxFloor?: string | null;
  minMainArea?: string | null;
  needsParking?: boolean;
  /** Comma-separated building identifiers to exclude. */
  excludedBuildings?: string | null;
}

export interface Weights {
  price: number;
  payment: number;
  area: number;
  floor: number;
}

export interface RankedItem {
  id: string;
  passes: boolean;
  /** Hebrew reasons a hard requirement failed (or could not be checked). */
  failed: string[];
  /** 0–100 weighted score over the criteria that have data. null when no criterion has data or all weights are 0. */
  score: number | null;
  /** Share of the total weight that had data (0–1). A low coverage means the score is less reliable. */
  coverage: number;
}

/** Parses a floor label to a number: "3" → 3, "0+1" → 0, "קרקע" → 0, "-1" → -1. Unknown → null. */
export function parseFloor(label: string): Dec | null {
  const t = label.trim();
  if (!t) return null;
  if (/קרקע/.test(t)) return new D(0);
  const m = t.match(/^-?\d+/);
  return m ? new D(m[0]) : null;
}

function checkHard(x: RankInput, r: HardRequirements): string[] {
  const failed: string[] = [];
  const cmp = (v: Dec | null, bound: string | null | undefined, kind: "min" | "max", label: string) => {
    const b = maybe(bound ?? null);
    if (b === null) return;
    if (v === null) failed.push(`${label}: חסר נתון לבדיקה`);
    else if (kind === "min" ? v.lt(b) : v.gt(b)) failed.push(label);
  };
  cmp(x.rooms, r.minRooms, "min", "פחות חדרים מהנדרש");
  cmp(x.rooms, r.maxRooms, "max", "יותר חדרים מהנדרש");
  cmp(x.price, r.maxPrice, "max", "מחיר מעל התקרה");
  cmp(x.floor, r.minFloor, "min", "קומה נמוכה מהנדרש");
  cmp(x.floor, r.maxFloor, "max", "קומה גבוהה מהנדרש");
  cmp(x.mainArea, r.minMainArea, "min", "שטח קטן מהנדרש");
  if (r.needsParking) {
    if (x.parkingCount === null) failed.push("חניה: חסר נתון לבדיקה");
    else if (x.parkingCount.lte(0)) failed.push("אין חניה");
  }
  const excluded = (r.excludedBuildings ?? "")
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (excluded.length && excluded.includes(x.building.trim())) failed.push("בניין שהוחרג");
  return failed;
}

/**
 * Hard requirements filter, then a weighted min-max score among the apartments that pass.
 * Lower price/payment is better; larger area and higher floor are better.
 * Ties are broken by id, so the order is deterministic.
 */
export function rankApartments(items: RankInput[], req: HardRequirements, w: Weights): RankedItem[] {
  const criteria: { key: keyof Weights; get: (x: RankInput) => Dec | null; higherIsBetter: boolean }[] = [
    { key: "price", get: (x) => x.price, higherIsBetter: false },
    { key: "payment", get: (x) => x.monthlyPayment, higherIsBetter: false },
    { key: "area", get: (x) => x.mainArea, higherIsBetter: true },
    { key: "floor", get: (x) => x.floor, higherIsBetter: true },
  ];
  const withHard = items.map((x) => ({ x, failed: checkHard(x, req) }));
  const pool = withHard.filter((h) => h.failed.length === 0).map((h) => h.x);
  const ranges = new Map<keyof Weights, { lo: Dec; hi: Dec } | null>();
  for (const c of criteria) {
    const vals = pool.map(c.get).filter((v): v is Dec => v !== null);
    ranges.set(c.key, vals.length ? { lo: D.min(...vals), hi: D.max(...vals) } : null);
  }
  const totalWeight = criteria.reduce((s, c) => s + Math.max(0, w[c.key]), 0);

  const result = withHard.map(({ x, failed }): RankedItem => {
    if (failed.length) return { id: x.id, passes: false, failed, score: null, coverage: 0 };
    let weighted = new D(0);
    let usedWeight = 0;
    for (const c of criteria) {
      const weight = Math.max(0, w[c.key]);
      const v = c.get(x);
      const range = ranges.get(c.key);
      if (weight === 0 || v === null || !range) continue;
      const span = range.hi.minus(range.lo);
      const norm = span.isZero() ? new D(1) : v.minus(range.lo).div(span);
      weighted = weighted.plus((c.higherIsBetter ? norm : new D(1).minus(norm)).times(weight));
      usedWeight += weight;
    }
    const score = usedWeight > 0 ? Number(weighted.div(usedWeight).times(100).toDecimalPlaces(1)) : null;
    return { id: x.id, passes: true, failed: [], score, coverage: totalWeight > 0 ? usedWeight / totalWeight : 0 };
  });

  return result.sort((a, b) => {
    if (a.passes !== b.passes) return a.passes ? -1 : 1;
    const sa = a.score ?? -1;
    const sb = b.score ?? -1;
    if (sa !== sb) return sb - sa;
    return a.id.localeCompare(b.id);
  });
}
