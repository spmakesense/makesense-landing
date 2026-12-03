import type { Dec } from "@/engine";

const ils = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 0 });
const num2 = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 2 });

export const MISSING = "—";

/** Whole-shekel display. Rounding happens only here (engine keeps full precision). */
export function fmtILS(v: Dec | null | undefined): string {
  if (v === null || v === undefined) return MISSING;
  return `${ils.format(Number(v.toDecimalPlaces(0).toString()))} ₪`;
}

export function fmtNum(v: Dec | null | undefined, digits = 2): string {
  if (v === null || v === undefined) return MISSING;
  return new Intl.NumberFormat("he-IL", { maximumFractionDigits: digits }).format(Number(v.toDecimalPlaces(digits).toString()));
}

export function fmtSqm(v: Dec | null | undefined): string {
  return v === null || v === undefined ? MISSING : `${num2.format(Number(v.toDecimalPlaces(2).toString()))} מ״ר`;
}

/** value is a percent number (e.g. 3.25 → "3.25%"). */
export function fmtPct(v: Dec | null | undefined, digits = 2): string {
  if (v === null || v === undefined) return MISSING;
  return `${fmtNum(v, digits)}%`;
}

/** value is a ratio (e.g. 0.68 → "68%"). */
export function fmtRatio(v: Dec | null | undefined, digits = 1): string {
  if (v === null || v === undefined) return MISSING;
  return fmtPct(v.times(100), digits);
}
