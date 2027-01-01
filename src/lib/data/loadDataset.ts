import orderHistory from "@/data/order-history.json";
import type { OrderLineRecord } from "@/types/orderRecord";

export function loadOrderHistory(): OrderLineRecord[] {
  return orderHistory as OrderLineRecord[];
}
