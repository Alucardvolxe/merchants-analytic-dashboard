import { describe, expect, it } from "vitest";
import { getReturnsByPeriod } from "@/lib/metrics/returnsByPeriod";
import { buildOrderLine as line } from "@/lib/testFixtures";

describe("getReturnsByPeriod", () => {
  it("groups and filters by returnDate, not orderDate", () => {
    const orders = [
      // Ordered before the window, but returned inside it: should count.
      line({
        orderId: "#1",
        orderDate: "2025-10-01",
        returned: true,
        returnDate: "2025-10-21",
        returnReason: "Too small",
        refundAmount: 94,
      }),
      // Ordered inside the window, but returned after it: should not count.
      line({
        orderId: "#2",
        orderDate: "2025-10-22",
        returned: true,
        returnDate: "2025-11-05",
        returnReason: "Changed mind",
        refundAmount: 50,
      }),
      // Not returned at all.
      line({ orderId: "#3", returned: false }),
    ];

    const result = getReturnsByPeriod(orders, new Date(2025, 9, 20), new Date(2025, 9, 26));

    expect(result.totalReturns).toBe(1);
    expect(result.totalRefundAmount).toBe(94);
    expect(result.byReason).toEqual([{ reason: "Too small", count: 1, refundAmount: 94 }]);
    expect(result.byDay).toEqual([{ date: "2025-10-21", count: 1, refundAmount: 94 }]);
  });

  it("sorts byReason by count descending and byDay chronologically", () => {
    const orders = [
      line({ orderId: "#1", returned: true, returnDate: "2025-10-22", returnReason: "Defective", refundAmount: 10 }),
      line({ orderId: "#2", returned: true, returnDate: "2025-10-21", returnReason: "Defective", refundAmount: 10 }),
      line({ orderId: "#3", returned: true, returnDate: "2025-10-23", returnReason: "Too small", refundAmount: 20 }),
    ];

    const result = getReturnsByPeriod(orders, new Date(2025, 9, 20), new Date(2025, 9, 26));

    expect(result.byReason.map((r) => r.reason)).toEqual(["Defective", "Too small"]);
    expect(result.byDay.map((d) => d.date)).toEqual(["2025-10-21", "2025-10-22", "2025-10-23"]);
  });
});
