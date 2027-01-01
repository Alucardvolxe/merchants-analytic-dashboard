import type { OrderLineRecord } from "@/types/orderRecord";
import type { TrendingProductsResult } from "@/types/product";
import { toIsoDate } from "@/lib/dateRanges";

/**
 * Ranks products by quantity sold within the period, breaking ties by
 * revenue (sum of `lineTotal`) when two products sold the same volume.
 */
export function getTrendingProducts(
  orders: OrderLineRecord[],
  startDate: Date,
  endDate: Date,
  limit?: number,
): TrendingProductsResult {
  const totals = new Map<string, { productName: string; unitsSold: number; revenue: number }>();

  for (const item of orders) {
    const orderDate = new Date(item.orderDate);
    if (orderDate < startDate || orderDate > endDate) continue;

    const existing = totals.get(item.productId);
    if (existing) {
      existing.unitsSold += item.quantity;
      existing.revenue += item.lineTotal;
    } else {
      totals.set(item.productId, {
        productName: item.productTitle,
        unitsSold: item.quantity,
        revenue: item.lineTotal,
      });
    }
  }

  const products = [...totals.entries()]
    .map(([productId, value]) => ({
      productId,
      productName: value.productName,
      unitsSold: value.unitsSold,
      revenue: Math.round(value.revenue * 100) / 100,
    }))
    .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue);

  return {
    startDate: toIsoDate(startDate),
    endDate: toIsoDate(endDate),
    products: limit ? products.slice(0, limit) : products,
  };
}
