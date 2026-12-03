import { describe, expect, it } from "vitest";
import { analyseClient, deriveUnit } from "./derive";
import { autoMapColumns, findHeaderRow, fixReversedHebrew, itemsToTable, mappedToUnits, mapRows, parseNumberCell, parsePasted, reconcile, type TextItem } from "./g4";
import { exampleData } from "./store";

describe("G4 import", () => {
  it("parses numbers without ever turning an empty cell into 0", () => {
    expect(parseNumberCell("1,234,567 ₪")).toBe("1234567");
    expect(parseNumberCell("85.5 מ״ר")).toBe("85.5");
    expect(parseNumberCell("")).toBe("");
    expect(parseNumberCell("—")).toBe("");
  });

  it("fixes Hebrew stored in visual order, keeping numbers readable", () => {
    expect(fixReversedHebrew("הריד")).toBe("דירה");
    expect(fixReversedHebrew("12 הריד")).toBe("דירה 12");
    expect(fixReversedHebrew("1234")).toBe("1234");
  });

  it("groups PDF text items into right-to-left columns and rows, keeping empty cells", () => {
    // Two rows; the second has no balcony value (empty cell must stay empty, columns must not shift).
    const it = (str: string, x: number, y: number, page = 1): TextItem => ({ str, x, y, width: 20, page });
    const items = [
      it("דירה", 500, 700), it("חדרים", 400, 700), it("מרפסת", 300, 700), it("מחיר", 200, 700),
      it("1", 500, 680), it("4", 400, 680), it("12", 300, 680), it("1,500,000", 200, 680),
      it("2", 500, 660), it("3", 400, 660), it("1,200,000", 200, 660),
    ];
    const t = itemsToTable(items);
    expect(t.columnCount).toBe(4);
    expect(t.rows[0]!.cells).toEqual(["דירה", "חדרים", "מרפסת", "מחיר"]);
    expect(t.rows[2]!.cells).toEqual(["2", "3", "", "1,200,000"]);
    const h = findHeaderRow(t.rows);
    const mapping = autoMapColumns(t.rows[h]!.cells);
    expect(mapping).toEqual(["apartment", "rooms", "balconyArea", "officialPrice"]);
    const mapped = mapRows(t.rows, mapping, h);
    expect(mapped[2]!.values).toEqual({ apartment: "2", rooms: "3", balconyArea: "", officialPrice: "1200000" });
    expect(mapped[2]!.page).toBe(1);
    expect(mapped[2]!.row).toBe(3);
  });

  it("skips repeated headers, totals and empty rows; flags problems; reconciles counts", () => {
    const t = parsePasted("מגרש\tבניין\tמס' דירה\tקומה\tחדרים\tשטח עיקרי\tמחיר\n101\t1\t1\t1\t4\t100\t1,500,000\nמגרש\tבניין\tמס' דירה\tקומה\tחדרים\tשטח עיקרי\tמחיר\n101\t1\t2\t0+1\t\t95\tלא ידוע\n101\t1\t2\t2\t3\t80\t1,100,000\nסה\"כ\t\t\t\t\t\t2,600,000");
    const h = findHeaderRow(t.rows);
    const mapping = autoMapColumns(t.rows[h]!.cells);
    expect(mapping).toEqual(["plot", "building", "apartment", "floor", "rooms", "mainArea", "officialPrice"]);
    const rows = mapRows(t.rows, mapping, h);
    expect(rows.filter((r) => r.skipped).map((r) => r.skipReason)).toEqual(["לפני שורת הכותרת", "כותרת חוזרת", "שורת סיכום או חתימה"]);
    const bad = rows[3]!;
    expect(bad.values.floor).toBe("0+1");
    expect(bad.problems).toContain("חסר מספר חדרים");
    expect(bad.problems.some((p) => p.includes("לא מספרי"))).toBe(true);
    const rec = reconcile(rows, "4");
    expect(rec).toEqual({ imported: 3, declared: 4, difference: -1, withProblems: 1, duplicates: ["101/1/2"] });
    const units = mappedToUnits(rows, "p1", { kind: "paste" });
    expect(units).toHaveLength(3);
    expect(units[0]!.provenance).toEqual({ kind: "paste", fileName: undefined, page: 1, row: 2 });
    expect(units[0]!.storageArea).toBe("");
  });

  it("parses quoted CSV", () => {
    expect(parsePasted('a,"1,200",b\n').rows[0]!.cells).toEqual(["a", "1,200", "b"]);
  });
});

describe("advisor derive", () => {
  const ex = exampleData();
  const project = ex.projects[0]!;

  it("prices a unit with the engine; an official price takes priority and is never discounted again", () => {
    const u = ex.units.find((x) => x.id === "ex-1-3")!; // 4 rooms, 100 sqm, balcony 12, storage 6, parking 1
    const d = deriveUnit(project, u);
    expect(d.formula!.finalPriceRounded!.toString()).toBe("1598595");
    expect(d.effective.kind).toBe("official_g4");
    expect(d.effective.amount!.toString()).toBe("1605000");
    expect(d.discrepancy!.significant).toBe(false);
  });

  it("missing storage keeps the formula price incomplete instead of assuming 0", () => {
    const u = { ...ex.units.find((x) => x.id === "ex-1-1")!, storageArea: "" , officialPrice: "" };
    const d = deriveUnit(project, u);
    expect(d.formula!.status).toBe("incomplete");
    expect(d.effective.amount).toBeNull();
  });

  it("an advisor-confirmed price wins over the official and calculated prices", () => {
    const u = { ...ex.units.find((x) => x.id === "ex-1-3")!, advisorPrice: "1590000" };
    expect(deriveUnit(project, u).effective.kind).toBe("advisor_confirmed");
  });

  it("client analysis ranks the project units and applies hard requirements", () => {
    const a = analyseClient(ex.clients[0]!, project, ex.units);
    expect(a.rows).toHaveLength(24);
    const passing = a.rows.filter((r) => r.rank.passes);
    expect(passing.every((r) => Number(r.unit.rooms) >= 4)).toBe(true);
    // Passing units come first, sorted by score.
    const firstFail = a.rows.findIndex((r) => !r.rank.passes);
    expect(a.rows.slice(firstFail).every((r) => !r.rank.passes)).toBe(true);
    expect(a.rows[0]!.suitability.status).not.toBe("insufficient_data");
  });
});

describe("presentation allow-list", () => {
  it("never includes internal notes or provenance", async () => {
    const { buildPresentationModel } = await import("./presentation");
    const ex = exampleData();
    const c = { ...ex.clients[0]!, internalNotes: "SECRET-INTERNAL-NOTE" };
    const m = buildPresentationModel(c, ex.projects[0]!, ex.units);
    const json = JSON.stringify(m);
    expect(json).not.toContain("SECRET-INTERNAL-NOTE");
    expect(json).not.toContain("provenance");
    expect(json).not.toContain("example");
    expect(m.shortlist.map((u) => u.id)).toEqual(c.shortlist);
    expect(m.clientNotes).toBe(c.clientNotes);
  });

  it("hidden slides are removed", async () => {
    const { buildPresentationModel } = await import("./presentation");
    const ex = exampleData();
    const m = buildPresentationModel({ ...ex.clients[0]!, hiddenSlides: ["schedule", "notes"] }, ex.projects[0]!, ex.units);
    expect(m.slides.map((s) => s.key)).toEqual(["summary", "ranked", "compare", "shortlist", "documents"]);
  });
});

describe("developer site URL", () => {
  it("accepts https only", async () => {
    const { safeHttpsUrl } = await import("./url");
    expect(safeHttpsUrl("example.co.il")).toBe("https://example.co.il/");
    expect(safeHttpsUrl("https://www.example.com/project?a=1")).toBe("https://www.example.com/project?a=1");
    expect(safeHttpsUrl("http://example.com")).toBeNull();
    expect(safeHttpsUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpsUrl("data:text/html,x")).toBeNull();
    expect(safeHttpsUrl("https://user:pw@example.com")).toBeNull();
    expect(safeHttpsUrl("https://localhost")).toBeNull();
    expect(safeHttpsUrl("")).toBeNull();
  });
});
