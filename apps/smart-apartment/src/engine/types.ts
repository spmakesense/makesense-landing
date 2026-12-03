import type { Dec } from "./money";

/** complete = all inputs present and valid; incomplete = a required input or rule is missing; invalid = inputs are wrong. */
export type CalcStatus = "complete" | "incomplete" | "invalid";

export type Severity = "error" | "warning" | "info";

export interface Issue {
  code: string;
  severity: Severity;
  /** Customer-facing Hebrew message. */
  message: string;
  field?: string;
}

/** One line of a transparent, step-by-step Hebrew explanation. */
export interface Step {
  label: string;
  formula?: string;
  value: Dec | null;
  unit?: "ILS" | "sqm" | "percent" | "ratio" | "months" | "years";
}

export type VatStatus = "includes" | "excludes" | "unknown";

export type VerificationStatus = "verified" | "unverified" | "requires_verification";

export interface PriceInput {
  value: Dec | number | string | null;
  vatStatus: VatStatus;
}

export function statusFrom(issues: Issue[]): CalcStatus {
  if (issues.some((i) => i.severity === "error" && i.code.startsWith("invalid"))) return "invalid";
  if (issues.some((i) => i.severity === "error")) return "incomplete";
  return "complete";
}

export const ENGINE_VERSION = "1.0.0";
