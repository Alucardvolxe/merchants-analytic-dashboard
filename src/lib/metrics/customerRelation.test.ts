import { describe, expect, it } from "vitest";
import { getCustomerRelation } from "@/lib/metrics/customerRelation";
import { buildOrderLine as line } from "@/lib/testFixtures";

describe("getCustomerRelation", () => {
  const start = new Date(2025, 9, 20);
  const end = new Date(2025, 9, 26);

  it("counts repeat and new customers from isRepeatCustomer", () => {
    const orders = [
      line({ customerId: "C-1", isRepeatCustomer: true }),
      line({ customerId: "C-2", isRepeatCustomer: false }),
      line({ customerId: "C-3", isRepeatCustomer: false }),
    ];

    const result = getCustomerRelation(orders, start, end);

    expect(result.repeatCustomers).toBe(1);
    expect(result.newCustomers).toBe(2);
    expect(result.totalCustomers).toBe(3);
    expect(result.repeatRate).toBeCloseTo(1 / 3, 2);
  });

  it("counts a customer once even with multiple line items in the period", () => {
    const orders = [
      line({ orderId: "#1", customerId: "C-1", isRepeatCustomer: true }),
      line({ orderId: "#1", customerId: "C-1", isRepeatCustomer: true }),
    ];

    const result = getCustomerRelation(orders, start, end);

    expect(result.repeatCustomers).toBe(1);
    expect(result.totalCustomers).toBe(1);
  });

  it("returns a repeatRate of 0 when there are no customers in the period", () => {
    const result = getCustomerRelation([], start, end);

    expect(result.repeatRate).toBe(0);
  });
});
