import type { OrderLineRecord } from "@/types/orderRecord";
import type { CustomerRelationResult } from "@/types/customerMetric";
import { toIsoDate } from "@/lib/dateRanges";

/**
 * Counts repeat vs. new customers in a period using each line item's
 * `isRepeatCustomer` flag, and links the two counts through `repeatRate` so
 * one number tells you how the period's customer base is split. A customer
 * is counted once per period even if they have several line items.
 */
export function getCustomerRelation(
  orders: OrderLineRecord[],
  startDate: Date,
  endDate: Date,
): CustomerRelationResult {
  const seenCustomers = new Set<string>();
  let repeatCustomers = 0;
  let newCustomers = 0;

  for (const item of orders) {
    const orderDate = new Date(item.orderDate);
    if (orderDate < startDate || orderDate > endDate) continue;
    if (seenCustomers.has(item.customerId)) continue;

    seenCustomers.add(item.customerId);
    if (item.isRepeatCustomer) {
      repeatCustomers += 1;
    } else {
      newCustomers += 1;
    }
  }

  const totalCustomers = repeatCustomers + newCustomers;

  return {
    startDate: toIsoDate(startDate),
    endDate: toIsoDate(endDate),
    repeatCustomers,
    newCustomers,
    totalCustomers,
    repeatRate: totalCustomers === 0 ? 0 : Math.round((repeatCustomers / totalCustomers) * 1000) / 1000,
  };
}
