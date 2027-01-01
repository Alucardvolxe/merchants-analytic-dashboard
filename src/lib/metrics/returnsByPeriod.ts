import type { OrderLineRecord } from "@/types/orderRecord";
import type { ReturnsPeriodResult } from "@/types/returnsMetric";
import { toIsoDate } from "@/lib/dateRanges";

/**
 * Groups and filters returns by `returnDate` (not the original order date),
 * since a return can land in a different period than the sale it reverses.
 * Only line items flagged `returned` with a `returnDate` are considered.
 */
export function getReturnsByPeriod(
  orders: OrderLineRecord[],
  startDate: Date,
  endDate: Date,
): ReturnsPeriodResult {
  const byReason = new Map<string, { count: number; refundAmount: number }>();
  const byDay = new Map<string, { count: number; refundAmount: number }>();

  let totalReturns = 0;
  let totalRefundAmount = 0;

  for (const item of orders) {
    if (!item.returned || !item.returnDate) continue;

    const returnDate = new Date(item.returnDate);
    if (returnDate < startDate || returnDate > endDate) continue;

    const refundAmount = item.refundAmount ?? 0;
    const reason = item.returnReason ?? "Unspecified";

    totalReturns += 1;
    totalRefundAmount += refundAmount;

    const reasonTotals = byReason.get(reason) ?? { count: 0, refundAmount: 0 };
    reasonTotals.count += 1;
    reasonTotals.refundAmount += refundAmount;
    byReason.set(reason, reasonTotals);

    const dayKey = toIsoDate(returnDate);
    const dayTotals = byDay.get(dayKey) ?? { count: 0, refundAmount: 0 };
    dayTotals.count += 1;
    dayTotals.refundAmount += refundAmount;
    byDay.set(dayKey, dayTotals);
  }

  return {
    startDate: toIsoDate(startDate),
    endDate: toIsoDate(endDate),
    totalReturns,
    totalRefundAmount: Math.round(totalRefundAmount * 100) / 100,
    byReason: [...byReason.entries()]
      .map(([reason, value]) => ({
        reason,
        count: value.count,
        refundAmount: Math.round(value.refundAmount * 100) / 100,
      }))
      .sort((a, b) => b.count - a.count),
    byDay: [...byDay.entries()]
      .map(([date, value]) => ({
        date,
        count: value.count,
        refundAmount: Math.round(value.refundAmount * 100) / 100,
      }))
      .sort((a, b) => a.date.localeCompare(b.date)),
  };
}
