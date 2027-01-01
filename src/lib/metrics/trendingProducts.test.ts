import { describe, expect, it } from "vitest";
import { getTrendingProducts } from "@/lib/metrics/trendingProducts";
import { buildOrderLine as line } from "@/lib/testFixtures";

describe("getTrendingProducts", () => {
  const start = new Date(2025, 9, 20);
  const end = new Date(2025, 9, 26);

  it("ranks by units sold first", () => {
    const orders = [
      line({ productId: "P-A", productTitle: "A", quantity: 5, lineTotal: 50 }),
      line({ productId: "P-B", productTitle: "B", quantity: 10, lineTotal: 20 }),
    ];

    const result = getTrendingProducts(orders, start, end);

    expect(result.products.map((p) => p.productId)).toEqual(["P-B", "P-A"]);
  });

  it("breaks a tie in units sold using revenue", () => {
    const orders = [
      line({ productId: "P-A", productTitle: "A", quantity: 5, lineTotal: 50 }),
      line({ productId: "P-B", productTitle: "B", quantity: 5, lineTotal: 80 }),
    ];

    const result = getTrendingProducts(orders, start, end);

    expect(result.products.map((p) => p.productId)).toEqual(["P-B", "P-A"]);
  });

  it("aggregates multiple line items for the same product", () => {
    const orders = [
      line({ orderId: "#1", productId: "P-A", quantity: 2, lineTotal: 20 }),
      line({ orderId: "#2", productId: "P-A", quantity: 3, lineTotal: 30 }),
    ];

    const result = getTrendingProducts(orders, start, end);

    expect(result.products).toEqual([
      { productId: "P-A", productName: "Widget", unitsSold: 5, revenue: 50 },
    ]);
  });

  it("applies the optional limit after sorting", () => {
    const orders = [
      line({ productId: "P-A", quantity: 10, lineTotal: 100 }),
      line({ productId: "P-B", quantity: 5, lineTotal: 50 }),
      line({ productId: "P-C", quantity: 1, lineTotal: 10 }),
    ];

    const result = getTrendingProducts(orders, start, end, 2);

    expect(result.products.map((p) => p.productId)).toEqual(["P-A", "P-B"]);
  });
});
