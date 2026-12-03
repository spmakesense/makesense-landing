import Decimal from "decimal.js";

/**
 * Decimal-safe arithmetic for every monetary and area value in the engine.
 * Full precision is preserved internally; rounding happens only for display
 * (or where a documented contractual rule requires it).
 */
export const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export type Dec = InstanceType<typeof D>;
export type NumLike = Dec | number | string;

export const ZERO = new D(0);
export const ONE = new D(1);

export function d(v: NumLike): Dec {
  return new D(v as Decimal.Value);
}

/** Converts a possibly-missing input to Decimal; null/undefined/"" stay null (never 0). */
export function maybe(v: NumLike | null | undefined): Dec | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "string" && v.trim() === "") return null;
  try {
    const x = d(v);
    return x.isFinite() ? x : null;
  } catch {
    return null;
  }
}

export function max(...xs: Dec[]): Dec {
  return D.max(...xs);
}

export function min(...xs: Dec[]): Dec {
  return D.min(...xs);
}

/** Display rounding to whole shekels (ROUND_HALF_UP). */
export function roundShekel(v: Dec): Dec {
  return v.toDecimalPlaces(0, Decimal.ROUND_HALF_UP);
}

export function sum(xs: Dec[]): Dec {
  return xs.reduce((a, b) => a.plus(b), ZERO);
}
