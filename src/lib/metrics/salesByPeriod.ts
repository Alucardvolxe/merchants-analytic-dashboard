import type { OrderLineRecord } from "@/types/orderRecord";
import type { SalesPeriodResult } from "@/types/salesMetric";
import { toIsoDate } from "@/lib/dateRanges";

/**
 * Total sales for a period, tracked by distinct order number (`orderId`).
 *
 * A single order can have several line items; `orderCount` counts each
 * order number once while `totalSales` sums every line item's `lineTotal`
 * (already net of its discount) within the window.
 */
export function calculateSalesByPeriod(
  orders: OrderLineRecord[],
  startDate: Date,
  endDate: Date,
): SalesPeriodResult {
  const orderNumbers = new Set<string>();
  let totalSales = 0;

  for (const item of orders) {
    const orderDate = new Date(item.orderDate);
    if (orderDate < startDate || orderDate > endDate) continue;

    orderNumbers.add(item.orderId);
    totalSales += item.lineTotal;
  }

  return {
    startDate: toIsoDate(startDate),
    endDate: toIsoDate(endDate),
    orderCount: orderNumbers.size,
    totalSales: Math.round(totalSales * 100) / 100,
    orderNumbers: [...orderNumbers].sort(),
  };
}
