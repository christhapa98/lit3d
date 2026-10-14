import { describe, expect, it } from "vitest";
import { orderStage } from "@/modules/orders/data/order-stage";
describe("Customer order stages", () => {
  it("groups queued printing and quality checks without inventing dispatch", () => {
    expect(orderStage("queued")).toBe(2);
    expect(orderStage("printing")).toBe(2);
    expect(orderStage("quality_check")).toBe(2);
    expect(orderStage("ready")).toBe(3);
    expect(orderStage("dispatched")).toBe(4);
    expect(orderStage("completed")).toBe(5);
  });
});
