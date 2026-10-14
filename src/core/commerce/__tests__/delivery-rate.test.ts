import { describe, expect, it } from "vitest";
import { deliveryRate } from "@/core/commerce/delivery-rate";
import { commerceSettings } from "@/core/commerce/__tests__/sales-fixture";
const settings = { ...commerceSettings, deliveryRateBands: [{ city: "Kathmandu", maxWeightGrams: 500, feeMinor: 15000 }, { city: "Kathmandu", maxWeightGrams: 1000, feeMinor: 20000 }, { city: "*", maxWeightGrams: 1000, feeMinor: 30000 }] };
describe("Delivery weight and destination rates", () => {
  it("uses the smallest fitting band for the destination", () => {
    expect(deliveryRate(settings, 500, " kathmandu ")).toEqual({ feeMinor: 15000, pending: false });
    expect(deliveryRate(settings, 501, "Kathmandu").feeMinor).toBe(20000);
  });
  it("uses an explicit nationwide fallback for unmatched destinations", () => {
    expect(deliveryRate(settings, 400, "Patan").feeMinor).toBe(30000);
  });
  it("waits for an address without presenting zero as free delivery", () => {
    expect(deliveryRate(settings, 400)).toEqual({ feeMinor: undefined, pending: true });
  });
  it("blocks unsupported weight instead of falling back to another location", () => {
    expect(() => deliveryRate(settings, 1001, "Kathmandu")).toThrow("DELIVERY_UNAVAILABLE");
  });
  it("preserves explicitly configured free flat delivery", () => {
    expect(deliveryRate({ ...commerceSettings, deliveryFeeMinor: 0 }, 400)).toEqual({ feeMinor: 0, pending: false });
  });
});
