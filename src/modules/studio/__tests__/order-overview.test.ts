import { describe, expect, it } from "vitest";
import type { Order } from "@/core/commerce/types";
import { orderOverview } from "@/modules/studio/data/order-overview";
const now = new Date(2026, 5, 15, 12);
function order(id: string, value: Partial<Order>) {
  return { id, created_at: `2026-06-0${id}T00:00:00Z`, status: "queued", payment_status: "unpaid", total_minor: 100, ...value } as Order;
}
const readyDate = (date: string) => ({ operator: "", printer: "", note: "", paymentReference: "", readyDate: date });
describe("Order overview", () => {
  it("separates paid revenue from money still owed on open orders", () => {
    const result = orderOverview([order("1", { total_minor: 500 }), order("2", { status: "completed", payment_status: "paid", total_minor: 900 }), order("3", { status: "cancelled", total_minor: 700 }), order("4", { status: "completed", payment_status: "refunded", total_minor: 50 })], now);
    expect(result.outstandingMinor).toBe(500);
    expect(result.collectedMinor).toBe(900);
  });
  it("puts cancellations first, then late work, then new orders oldest first", () => {
    const result = orderOverview([order("5", { status: "received" }), order("2", { status: "received" }), order("3", { production: readyDate("2026-06-14") }), order("4", { cancellation_request: "Changed my mind" })], now);
    expect(result.attention.map(item => [item.order.id, item.reason])).toEqual([["4", "cancellation"], ["3", "overdue"], ["2", "review"], ["5", "review"]]);
  });
  it("ignores orders due today, already ready, or closed", () => {
    const result = orderOverview([order("1", { production: readyDate("2026-06-15") }), order("2", { status: "ready", production: readyDate("2026-06-01") }), order("3", { status: "cancelled", cancellation_request: "No longer needed" })], now);
    expect(result.attention).toEqual([]);
  });
  it("keeps empty pipeline steps visible", () => {
    expect(orderOverview([], now).pipeline.map(step => step.count)).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});
