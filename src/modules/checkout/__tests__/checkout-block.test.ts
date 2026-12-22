import { describe, expect, it } from "vitest";
import { checkoutBlock } from "@/modules/checkout/data/checkout-block";
const quote = { items: [], totalMinor: 1000, leadDays: 1, currency: "NPR", commerceEnabled: true };
const state = { quote, error: null, isUpdating: false };
describe("Checkout blocks", () => {
  it("allows a priced order and waits for a first quote", () => {
    expect(checkoutBlock(state)).toBeNull();
    expect(checkoutBlock({ ...state, quote: undefined })).toBeNull();
  });
  it("reports quote errors and paused sales", () => {
    expect(checkoutBlock({ ...state, error: new Error("x") })).toBe("error");
    expect(checkoutBlock({ ...state, quote: { ...quote, commerceEnabled: false } })).toBe("paused");
  });
  it("reports an unserved city only once its quote has settled", () => {
    const pending = { ...quote, deliveryFeePending: true };
    expect(checkoutBlock({ ...state, quote: pending })).toBeNull();
    expect(checkoutBlock({ ...state, quote: pending, city: "Patan", isUpdating: true })).toBeNull();
    expect(checkoutBlock({ ...state, quote: pending, city: "Patan" })).toBe("undeliverable");
    expect(checkoutBlock({ ...state, quote: { ...quote, deliveryUnavailable: true } })).toBe("undeliverable");
  });
});
