import type { OrderLineRecord } from "../src/types/orderRecord";

/**
 * Parses the merchant's "Store Order History" CSV export into typed line
 * items. The export has no quoted/escaped commas, so a plain split is safe;
 * if a future export introduces quoted fields this will need a real CSV
 * parser instead.
 */
export function parseOrderHistoryCsv(csvText: string): OrderLineRecord[] {
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim().length > 0);
  const [, ...rows] = lines;

  return rows.map((row) => {
    const columns = row.split(",");
    const [
      orderId,
      lineItemId,
      orderDate,
      customerId,
      isRepeatCustomer,
      productId,
      productTitle,
      productCategory,
      variant,
      quantity,
      unitPrice,
      discountAmount,
      lineTotal,
      salesChannel,
      fulfillmentStatus,
      returned,
      returnDate,
      returnReason,
      refundAmount,
    ] = columns;

    return {
      orderId: orderId ?? "",
      lineItemId: lineItemId ?? "",
      orderDate: orderDate ?? "",
      customerId: customerId ?? "",
      isRepeatCustomer: isRepeatCustomer === "true",
      productId: productId ?? "",
      productTitle: productTitle ?? "",
      productCategory: productCategory ?? "",
      variant: variant ?? "",
      quantity: Number(quantity),
      unitPrice: Number(unitPrice),
      discountAmount: Number(discountAmount),
      lineTotal: Number(lineTotal),
      salesChannel: salesChannel ?? "",
      fulfillmentStatus: fulfillmentStatus ?? "",
      returned: returned === "true",
      returnDate: returnDate ? returnDate : null,
      returnReason: returnReason ? returnReason : null,
      refundAmount: refundAmount ? Number(refundAmount) : null,
    };
  });
}
