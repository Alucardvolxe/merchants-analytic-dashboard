import { describe, expect, it } from "vitest";
import { calculateSalesByPeriod } from "@/lib/metrics/salesByPeriod";
import { buildOrderLine as line } from "@/lib/testFixtures";

describe("calculateSalesByPeriod", () => {
  it("counts each order number once and sums lineTotal across its line items", () => {
    const orders = [
      line({ orderId: "#1", orderDate: "2025-10-21", lineTotal: 56 }),
      line({ orderId: "#1", orderDate: "2025-10-21", lineTotal: 74 }),
      line({ orderId: "#2", orderDate: "2025-10-22", lineTotal: 20 }),
    ];

    const result = calculateSalesByPeriod(orders, new Date(2025, 9, 20), new Date(2025, 9, 26));

    expect(result.orderCount).toBe(2);
    expect(result.totalSales).toBe(150);
    expect(result.orderNumbers).toEqual(["#1", "#2"]);
  });

  it("excludes orders outside the date range", () => {
    const orders = [
      line({ orderId: "#1", orderDate: "2025-10-19", lineTotal: 100 }),
      line({ orderId: "#2", orderDate: "2025-10-27", lineTotal: 100 }),
      line({ orderId: "#3", orderDate: "2025-10-22", lineTotal: 50 }),
    ];

    const result = calculateSalesByPeriod(orders, new Date(2025, 9, 20), new Date(2025, 9, 26));

    expect(result.orderCount).toBe(1);
    expect(result.totalSales).toBe(50);
  });
});
