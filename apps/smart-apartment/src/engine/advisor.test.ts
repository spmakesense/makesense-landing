import { describe, expect, it } from "vitest";
import { D } from "./money";
import { calculateFundingPlan } from "./mortgage/fundingPlan";
import { assessSuitability } from "./suitability/suitability";
import { parseFloor, rankApartments, type RankInput } from "./ranking/ranking";
import { buildPaymentSchedule } from "./schedule/schedule";
import { simulateSelection } from "./selection/selection";

const base = {
  availableEquity: "500000",
  acquisitionExpenses: "25000",
  financialReserve: "40000",
  annualRate: "0.045",
  years: "25",
  assumedMaxFinancingRatio: "0.75",
};

describe("suitability", () => {
  it("suitable / stretch / not suitable / insufficient data", () => {
    const plan = (price: string | null) => calculateFundingPlan({ ...base, purchasePrice: price });
    // 1,598,595 → mortgage 1,163,595 → 6,468/month at 4.5% over 25y
    expect(assessSuitability(plan("1598595"), new D(7500), new D(7000)).status).toBe("suitable");
    expect(assessSuitability(plan("1598595"), new D(7500), new D(6000)).status).toBe("stretch");
    const no = assessSuitability(plan("1598595"), new D(6000), null);
    expect(no.status).toBe("not_suitable");
    expect(no.reasons[0]).toContain("החזר");
    // 2,046,457 needs 511,614 equity at 75% but only 435,000 is available
    expect(assessSuitability(plan("2046457"), new D(20000), null).reasons).toContain("חסר הון עצמי לפי הנחת שיעור המימון.");
    expect(assessSuitability(plan(null), new D(7500), null).status).toBe("insufficient_data");
    expect(assessSuitability(plan("1598595"), null, null).status).toBe("insufficient_data");
  });

  it("a funding gap (expenses + reserve above equity) is not suitable", () => {
    const p = calculateFundingPlan({ ...base, availableEquity: "50000", purchasePrice: "1000000", assumedMaxFinancingRatio: null });
    expect(assessSuitability(p, new D(100000), null).status).toBe("not_suitable");
  });
});

describe("ranking", () => {
  const item = (id: string, price: number | null, area: number | null, floor: string, rooms = 4, parking = 1, building = "1"): RankInput => ({
    id,
    price: price === null ? null : new D(price),
    monthlyPayment: price === null ? null : new D(price / 250),
    mainArea: area === null ? null : new D(area),
    floor: parseFloor(floor),
    rooms: new D(rooms),
    parkingCount: new D(parking),
    building,
  });

  it("parses floors", () => {
    expect(parseFloor("0+1")!.toString()).toBe("0");
    expect(parseFloor("קרקע")!.toString()).toBe("0");
    expect(parseFloor("-1")!.toString()).toBe("-1");
    expect(parseFloor("12")!.toString()).toBe("12");
    expect(parseFloor("")).toBeNull();
  });

  it("filters hard requirements and scores the rest deterministically", () => {
    const items = [item("a", 1_500_000, 100, "3"), item("b", 1_400_000, 100, "8"), item("c", 1_900_000, 120, "10"), item("d", 1_450_000, 95, "2", 3)];
    const r = rankApartments(items, { minRooms: "4", maxPrice: "1800000" }, { price: 3, payment: 0, area: 1, floor: 1 });
    expect(r.map((x) => x.id)).toEqual(["b", "a", "c", "d"]);
    expect(r.find((x) => x.id === "c")!.failed).toEqual(["מחיר מעל התקרה"]);
    expect(r.find((x) => x.id === "d")!.failed).toEqual(["פחות חדרים מהנדרש"]);
    expect(r[0]!.score).toBe(100);
    expect(r[0]!.coverage).toBe(1);
  });

  it("missing data never counts as zero", () => {
    const items = [item("a", null, 100, "3"), item("b", 1_400_000, 100, "3")];
    const r = rankApartments(items, { maxPrice: "1800000" }, { price: 1, payment: 1, area: 1, floor: 1 });
    const a = r.find((x) => x.id === "a")!;
    expect(a.passes).toBe(false);
    expect(a.failed[0]).toContain("חסר נתון");
    const r2 = rankApartments(items, {}, { price: 1, payment: 1, area: 1, floor: 1 });
    expect(r2.find((x) => x.id === "a")!.coverage).toBe(0.5);
  });

  it("parking and excluded buildings", () => {
    const items = [item("a", 1, 1, "1", 4, 0), item("b", 1, 1, "1", 4, 1, "7")];
    const r = rankApartments(items, { needsParking: true, excludedBuildings: "7, 9" }, { price: 1, payment: 1, area: 1, floor: 1 });
    expect(r.every((x) => !x.passes)).toBe(true);
  });
});

describe("payment schedule", () => {
  const ms = (p: string[]) => p.map((percent, i) => ({ id: `m${i}`, label: `שלב ${i + 1}`, percent, date: "" }));
  it("splits equity first, then mortgage, and checks 100%", () => {
    const r = buildPaymentSchedule(new D(1_000_000), new D(250_000), ms(["20", "30", "50"]));
    expect(r.status).toBe("complete");
    expect(r.rows.map((x) => x.amount!.toString())).toEqual(["200000", "300000", "500000"]);
    expect(r.rows.map((x) => x.fromEquity!.toString())).toEqual(["200000", "50000", "0"]);
    expect(r.rows.map((x) => x.fromMortgage!.toString())).toEqual(["0", "250000", "500000"]);
    expect(r.rows.at(-1)!.cumulative!.toString()).toBe("1000000");
  });
  it("reports percentages that do not add up and missing values", () => {
    expect(buildPaymentSchedule(new D(1_000_000), null, ms(["20", "30"])).issues.map((i) => i.code)).toEqual(["percent_not_100", "missing_equity"]);
    expect(buildPaymentSchedule(null, null, ms(["100"])).status).toBe("incomplete");
    expect(buildPaymentSchedule(new D(1), new D(0), ms(["", "100"])).issues[0]!.code).toBe("missing_percent");
  });
});

describe("selection simulator", () => {
  it("next choice skips taken apartments, risk depends on people still before you", () => {
    const r = simulateSelection({ shortlist: ["a", "b", "c", "d", "e"], taken: ["a", "x"], position: 4 });
    expect(r.nextChoice).toBe("b");
    expect(r.takenShortlist).toEqual(["a"]);
    expect(r.stillBeforeYou).toBe(1);
    expect(r.risk).toBe("comfortable");
    expect(simulateSelection({ shortlist: ["a", "b"], taken: [], position: 3 }).risk).toBe("insufficient");
    expect(simulateSelection({ shortlist: ["a", "b", "c"], taken: [], position: 3 }).risk).toBe("tight");
    expect(simulateSelection({ shortlist: ["a"], taken: [], position: null }).risk).toBe("unknown");
    expect(simulateSelection({ shortlist: ["a"], taken: ["a"], position: 1 }).nextChoice).toBeNull();
  });
});
