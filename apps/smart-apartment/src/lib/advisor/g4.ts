import { TEXT_FIELDS, UNIT_FIELD_LABELS, UNIT_FIELDS, type InventoryUnit, type UnitField, type UnitSourceKind } from "./types";

/**
 * G4 (טופס ג׳4) import: text items → rows/columns → mapped units, with provenance.
 * The document is untrusted data: its text is only ever parsed into cells, never interpreted as instructions.
 * Empty cells stay empty (""), so columns never shift and nothing becomes 0.
 */

export interface TextItem {
  str: string;
  /** Left x in PDF points. */
  x: number;
  /** Baseline y in PDF points (grows upward). */
  y: number;
  width: number;
  page: number;
}

export interface RawRow {
  cells: string[];
  page: number;
  /** 1-based row number within its page. */
  row: number;
}

export interface ExtractedTable {
  rows: RawRow[];
  columnCount: number;
}

const HEBREW = /[֐-׿]/;

/** Reverses a string that the PDF stored in visual (left-to-right) order. Numbers inside keep their order. */
export function fixReversedHebrew(s: string): string {
  if (!HEBREW.test(s)) return s;
  const reversed = [...s].reverse().join("");
  // Re-reverse digit runs so "321" becomes "123" again.
  return reversed.replace(/[\d.,/+-]+/g, (m) => [...m].reverse().join(""));
}

/**
 * Groups items into rows (by y within a tolerance) and columns (by clustering x-centres across the whole
 * document). Columns are ordered right-to-left, so column 0 is the rightmost, as in a Hebrew table.
 */
export function itemsToTable(items: TextItem[], opts: { yTolerance?: number; columnGap?: number } = {}): ExtractedTable {
  const yTol = opts.yTolerance ?? 3;
  const gap = opts.columnGap ?? 12;
  const clean = items.filter((i) => i.str.trim() !== "");
  if (clean.length === 0) return { rows: [], columnCount: 0 };

  // Column anchors: cluster x-centres.
  const centres = clean.map((i) => i.x + i.width / 2).sort((a, b) => b - a);
  const anchors: number[] = [];
  let cluster: number[] = [];
  for (const c of centres) {
    if (cluster.length && cluster[cluster.length - 1]! - c > gap) {
      anchors.push(cluster.reduce((s, v) => s + v, 0) / cluster.length);
      cluster = [];
    }
    cluster.push(c);
  }
  if (cluster.length) anchors.push(cluster.reduce((s, v) => s + v, 0) / cluster.length);
  const colOf = (i: TextItem) => {
    const c = i.x + i.width / 2;
    let best = 0;
    for (let k = 1; k < anchors.length; k++) if (Math.abs(anchors[k]! - c) < Math.abs(anchors[best]! - c)) best = k;
    return best;
  };

  const rows: RawRow[] = [];
  const pages = [...new Set(clean.map((i) => i.page))].sort((a, b) => a - b);
  for (const page of pages) {
    const pageItems = clean.filter((i) => i.page === page).sort((a, b) => b.y - a.y || b.x - a.x);
    const lines: TextItem[][] = [];
    for (const it of pageItems) {
      const line = lines.find((l) => Math.abs(l[0]!.y - it.y) <= yTol);
      if (line) line.push(it);
      else lines.push([it]);
    }
    lines.forEach((line, idx) => {
      const cells: string[] = Array.from({ length: anchors.length }, () => "");
      for (const it of line.sort((a, b) => b.x - a.x)) {
        const c = colOf(it);
        cells[c] = cells[c] ? `${cells[c]} ${it.str.trim()}` : it.str.trim();
      }
      rows.push({ cells, page, row: idx + 1 });
    });
  }
  return { rows, columnCount: anchors.length };
}

/** Pasted rows from Excel/Sheets (tab-separated) or CSV. Quoted CSV fields are supported. */
export function parsePasted(text: string): ExtractedTable {
  const lines = text.replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
  const tab = lines.some((l) => l.includes("\t"));
  const splitCsv = (line: string) => {
    const out: string[] = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]!;
      if (q) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') q = false;
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") {
        out.push(cur);
        cur = "";
      } else cur += ch;
    }
    out.push(cur);
    return out;
  };
  const rows = lines.map((l, i) => ({ cells: (tab ? l.split("\t") : splitCsv(l)).map((c) => c.trim()), page: 1, row: i + 1 }));
  return { rows, columnCount: Math.max(0, ...rows.map((r) => r.cells.length)) };
}

const HEADER_HINTS: [UnitField, RegExp][] = [
  ["plot", /מגרש/],
  ["building", /בניין|בנין|מבנה/],
  ["apartment", /מס.?\s*דירה|^דירה$|דירה מס|מספר דירה/],
  ["floor", /קומה/],
  ["rooms", /חדר/],
  ["balconyArea", /מרפס/],
  ["gardenArea", /גינ/],
  ["storageArea", /מחסן/],
  ["parkingCount", /חני/],
  ["direction", /כיוונ/],
  ["officialPrice", /מחיר|תמורה/],
  ["mainArea", /שטח|עיקרי|מ"ר|מ״ר/],
];

/** Guesses the field of each column from a header row. Each field is used once; unknown columns map to "". */
export function autoMapColumns(header: string[]): (UnitField | "")[] {
  const used = new Set<UnitField>();
  return header.map((h) => {
    const t = h.trim();
    for (const [field, re] of HEADER_HINTS) {
      if (!used.has(field) && re.test(t)) {
        used.add(field);
        return field;
      }
    }
    return "";
  });
}

/** Index of the first row that looks like a header (≥ 2 recognised column names). -1 when none. */
export function findHeaderRow(rows: RawRow[]): number {
  return rows.findIndex((r) => autoMapColumns(r.cells).filter(Boolean).length >= 2);
}

/** "1,234,567 ₪" → "1234567"; "85.5 מ״ר" → "85.5"; "" or non-numeric → "". Never returns "0" for an empty cell. */
export function parseNumberCell(cell: string): string {
  const t = cell.replace(/[₪,\s]|מ"ר|מ״ר|מ'ר/g, "").replace(/[^\d.\-]/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(t)) return "";
  return t;
}

export interface MappedRow {
  values: Partial<Record<UnitField, string>>;
  page: number;
  row: number;
  /** Hebrew problems that need review before approval. */
  problems: string[];
  /** true when the row is a header repeat, a total or otherwise not an apartment. */
  skipped: boolean;
  skipReason?: string;
}

const REQUIRED: UnitField[] = ["apartment", "rooms"];

export function mapRows(rows: RawRow[], mapping: (UnitField | "")[], headerIndex: number): MappedRow[] {
  const header = headerIndex >= 0 ? rows[headerIndex]!.cells.join("|") : null;
  return rows.map((r, idx): MappedRow => {
    const base = { page: r.page, row: r.row };
    if (idx <= headerIndex) return { ...base, values: {}, problems: [], skipped: true, skipReason: "לפני שורת הכותרת" };
    const joined = r.cells.join("|");
    if (header && joined === header) return { ...base, values: {}, problems: [], skipped: true, skipReason: "כותרת חוזרת" };
    if (/סה"כ|סה״כ|סך הכל|חתימ/.test(joined)) return { ...base, values: {}, problems: [], skipped: true, skipReason: "שורת סיכום או חתימה" };
    const values: Partial<Record<UnitField, string>> = {};
    const problems: string[] = [];
    mapping.forEach((field, col) => {
      if (!field) return;
      const raw = (r.cells[col] ?? "").trim();
      if (TEXT_FIELDS.includes(field)) values[field] = raw;
      else {
        const n = parseNumberCell(raw);
        if (raw && !n) problems.push(`ערך לא מספרי ב"${UNIT_FIELD_LABELS[field]}": ${raw}`);
        values[field] = n;
      }
    });
    if (Object.values(values).every((v) => !v)) return { ...base, values, problems: [], skipped: true, skipReason: "שורה ריקה" };
    for (const f of REQUIRED) if (mapping.includes(f) && !values[f]) problems.push(`חסר ${f === "apartment" ? "מספר דירה" : "מספר חדרים"}`);
    return { ...base, values, problems, skipped: false };
  });
}

let seq = 0;
export function mappedToUnits(rows: MappedRow[], projectId: string, source: { kind: UnitSourceKind; fileName?: string }): InventoryUnit[] {
  return rows
    .filter((r) => !r.skipped)
    .map((r) => {
      seq += 1;
      const v = (f: UnitField) => r.values[f] ?? "";
      return {
        id: `u-${Date.now().toString(36)}-${seq}`,
        projectId,
        ...Object.fromEntries(UNIT_FIELDS.map((f) => [f, v(f)])),
        gardenArea: v("gardenArea"),
        officialPriceVat: "includes",
        advisorPrice: "",
        provenance: { kind: source.kind, fileName: source.fileName, page: r.page, row: r.row },
      } as InventoryUnit;
    });
}

export interface Reconciliation {
  imported: number;
  declared: number | null;
  difference: number | null;
  withProblems: number;
  duplicates: string[];
}

export function reconcile(rows: MappedRow[], declared: string): Reconciliation {
  const kept = rows.filter((r) => !r.skipped);
  const keys = kept.map((r) => [r.values.plot, r.values.building, r.values.apartment].map((x) => x ?? "").join("/"));
  const duplicates = [...new Set(keys.filter((k, i) => k.replace(/\//g, "") && keys.indexOf(k) !== i))];
  const d = /^\d+$/.test(declared.trim()) ? Number(declared.trim()) : null;
  return {
    imported: kept.length,
    declared: d,
    difference: d === null ? null : kept.length - d,
    withProblems: kept.filter((r) => r.problems.length).length,
    duplicates,
  };
}
