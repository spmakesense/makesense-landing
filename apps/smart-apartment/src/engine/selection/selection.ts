/**
 * Selection-day simulator. Deterministic and deliberately simple: it does not predict what other winners
 * will choose. It answers: given what is already taken, which shortlist apartment is next, and is the list
 * long enough for the number of people choosing before you?
 */

export type SelectionRisk = "comfortable" | "tight" | "insufficient" | "unknown";

export const SELECTION_RISK_LABELS: Record<SelectionRisk, string> = {
  comfortable: "הרשימה ארוכה מספיק",
  tight: "הרשימה צפופה",
  insufficient: "הרשימה קצרה מדי",
  unknown: "לא הוזן מיקום בבחירה",
};

export interface SelectionInput {
  /** Ordered shortlist (best first). */
  shortlist: string[];
  taken: string[];
  /** Your selection order number (1 = first). null when unknown. */
  position: number | null;
  /** How many apartments were already chosen by people before you (taken count is used when null). */
  chosenSoFar?: number | null;
}

export interface SelectionResult {
  nextChoice: string | null;
  availableShortlist: string[];
  takenShortlist: string[];
  /** People still to choose before you (position − 1 − chosen so far), never below 0. null when position is unknown. */
  stillBeforeYou: number | null;
  risk: SelectionRisk;
}

export function simulateSelection(input: SelectionInput): SelectionResult {
  const taken = new Set(input.taken);
  const availableShortlist = input.shortlist.filter((id) => !taken.has(id));
  const takenShortlist = input.shortlist.filter((id) => taken.has(id));
  const chosen = input.chosenSoFar ?? input.taken.length;
  const stillBeforeYou = input.position === null || !Number.isFinite(input.position) ? null : Math.max(0, input.position - 1 - chosen);
  let risk: SelectionRisk;
  if (stillBeforeYou === null) risk = "unknown";
  // In the worst case every person before you takes one of your shortlist apartments.
  else if (availableShortlist.length > stillBeforeYou * 2) risk = "comfortable";
  else if (availableShortlist.length > stillBeforeYou) risk = "tight";
  else risk = "insufficient";
  return { nextChoice: availableShortlist[0] ?? null, availableShortlist, takenShortlist, stillBeforeYou, risk };
}
