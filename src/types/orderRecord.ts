/**
 * One row of the merchant's "Store Order History" export: a single line
 * item on an order, denormalized with its return and customer-repeat state.
 * Several rows can share the same `orderId` when an order has more than one
 * line item.
 */
export interface OrderLineRecord {
  orderId: string;
  lineItemId: string;
  orderDate: string; // ISO date, e.g. "2025-07-14"
  customerId: string;
  isRepeatCustomer: boolean;
  productId: string;
  productTitle: string;
  productCategory: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  lineTotal: number;
  salesChannel: string;
  fulfillmentStatus: string;
  returned: boolean;
  returnDate: string | null;
  returnReason: string | null;
  refundAmount: number | null;
}
