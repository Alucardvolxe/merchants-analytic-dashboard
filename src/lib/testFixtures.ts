import type { OrderLineRecord } from "@/types/orderRecord";

/** Builds an OrderLineRecord for tests, filling in sane defaults for fields the test doesn't care about. */
export function buildOrderLine(overrides: Partial<OrderLineRecord>): OrderLineRecord {
  return {
    orderId: "#1",
    lineItemId: "LI-1",
    orderDate: "2025-10-21",
    customerId: "C-1",
    isRepeatCustomer: false,
    productId: "P-1",
    productTitle: "Widget",
    productCategory: "Misc",
    variant: "One Size",
    quantity: 1,
    unitPrice: 10,
    discountAmount: 0,
    lineTotal: 10,
    salesChannel: "Online Store",
    fulfillmentStatus: "fulfilled",
    returned: false,
    returnDate: null,
    returnReason: null,
    refundAmount: null,
    ...overrides,
  };
}
