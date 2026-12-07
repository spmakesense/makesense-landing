import { describe, expect, it } from "vitest";
import { totalAcquisitionCosts } from "./acquisition";

describe("totalAcquisitionCosts", () => {
  it("sums only entered categories", () => {
    const r = totalAcquisitionCosts({ lawyer: "8000", appraisal: "2000", purchaseTax: "0", other: "" });
    expect(r.total?.toString()).toBe("10000");
    expect(r.entered).toBe(3);
    expect(r.lines.map((l) => l.key)).toEqual(["lawyer", "appraisal", "purchaseTax"]);
  });
  it("is null (not 0) when nothing was entered", () => {
    expect(totalAcquisitionCosts({}).total).toBeNull();
  });
  it("flags negative or invalid values and leaves them out", () => {
    const r = totalAcquisitionCosts({ lawyer: "-5", appraisal: "abc", bankFees: "1000.5" });
    expect(r.invalid).toBe(true);
    expect(r.total?.toString()).toBe("1000.5");
  });
});
