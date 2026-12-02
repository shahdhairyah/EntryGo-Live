import { describe, it, expect } from "vitest";
import { parseAttendeeCsv } from "@/utils/csv";

describe("parseAttendeeCsv", () => {
  it("parses valid CSV with BOM and detects columns", () => {
    const csv = "\uFEFFName,Email,Tier\nAarav Patel,aarav@test.com,VIP\nDiya Shah,diya@test.com,Standard";
    const res = parseAttendeeCsv(csv);
    expect(res.validRows).toHaveLength(2);
    expect(res.invalidRows).toHaveLength(0);
    expect(res.duplicateRows).toHaveLength(0);
    expect(res.validRows[0].tier).toBe("VIP");
  });

  it("detects duplicates and missing names", () => {
    const csv = "Name,Email\nAarav,a@b.com\nAarav,a@b.com\n,missing@b.com";
    const res = parseAttendeeCsv(csv, "Standard");
    expect(res.validRows).toHaveLength(1);
    expect(res.duplicateRows).toHaveLength(1);
    expect(res.invalidRows).toHaveLength(1);
  });
});
