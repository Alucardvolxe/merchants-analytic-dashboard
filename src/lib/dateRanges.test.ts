import { describe, expect, it } from "vitest";
import { getLastWeekRange, getMonthToDateRange, toIsoDate } from "@/lib/dateRanges";

describe("getLastWeekRange", () => {
  it("returns the previous Monday-Sunday relative to a Monday reference date", () => {
    // 2025-10-27 is a Monday.
    const { startDate, endDate } = getLastWeekRange(new Date(2025, 9, 27));
    expect(toIsoDate(startDate)).toBe("2025-10-20");
    expect(toIsoDate(endDate)).toBe("2025-10-26");
  });

  it("returns the previous Monday-Sunday relative to a mid-week reference date", () => {
    // 2025-10-29 is a Wednesday.
    const { startDate, endDate } = getLastWeekRange(new Date(2025, 9, 29));
    expect(toIsoDate(startDate)).toBe("2025-10-20");
    expect(toIsoDate(endDate)).toBe("2025-10-26");
  });

  it("returns the previous Monday-Sunday relative to a Sunday reference date", () => {
    // 2025-11-02 is a Sunday.
    const { startDate, endDate } = getLastWeekRange(new Date(2025, 10, 2));
    expect(toIsoDate(startDate)).toBe("2025-10-20");
    expect(toIsoDate(endDate)).toBe("2025-10-26");
  });
});

describe("getMonthToDateRange", () => {
  it("runs from the 1st of the month through yesterday", () => {
    const { startDate, endDate } = getMonthToDateRange(new Date(2025, 9, 27));
    expect(toIsoDate(startDate)).toBe("2025-10-01");
    expect(toIsoDate(endDate)).toBe("2025-10-26");
  });

  it("collapses to the 1st when the reference date is itself the 1st", () => {
    const { startDate, endDate } = getMonthToDateRange(new Date(2025, 9, 1));
    expect(toIsoDate(startDate)).toBe("2025-10-01");
    expect(toIsoDate(endDate)).toBe("2025-10-01");
  });
});
