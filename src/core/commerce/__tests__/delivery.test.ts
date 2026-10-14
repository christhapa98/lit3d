import { describe, expect, it } from "vitest";
import { commerceSettingsSchema } from "@/core/commerce/storefront-settings";
import { customerSchema } from "@/core/commerce/order-schema";
import { commerceSettings } from "@/core/commerce/__tests__/sales-fixture";
describe("Cash on delivery configuration", () => {
  const settings = { ...commerceSettings, paymentMethod: "cash_delivery", deliveryCities: ["Patan"], deliveryFeeMinor: 15000, deliveryInstructions: "Call before delivery" };
  it("requires an explicit service area, fee and instructions before enabling sales", () => {
    expect(commerceSettingsSchema.safeParse(settings).success).toBe(true);
    for (const key of ["deliveryCities", "deliveryFeeMinor", "deliveryInstructions"] as const) expect(commerceSettingsSchema.safeParse({ ...settings, [key]: undefined }).success).toBe(false);
    expect(commerceSettingsSchema.safeParse({ ...settings, deliveryFeeMinor: 0 }).success).toBe(true);
    expect(commerceSettingsSchema.safeParse({ ...settings, deliveryFeeMinor: -1 }).success).toBe(false);
    expect(commerceSettingsSchema.safeParse({ ...settings, deliveryCities: ["Patan", "patan"] }).success).toBe(false);
  });
  it("allows configuring delivery while sales are disabled", () => {
    expect(commerceSettingsSchema.safeParse({ ...commerceSettings, enabled: false, paymentMethod: "cash_delivery" }).success).toBe(true);
  });
  it("validates the delivery address and preserves pickup compatibility", () => {
    const customer = { name: "Buyer", email: "buyer@example.com", phone: "9800000000" };
    expect(customerSchema.safeParse(customer).success).toBe(true);
    expect(customerSchema.safeParse({ ...customer, deliveryAddress: { street: "", city: "" } }).success).toBe(false);
    expect(customerSchema.parse({ ...customer, deliveryAddress: { street: " 12 Main Street ", city: " Patan " } }).deliveryAddress).toEqual({ street: "12 Main Street", city: "Patan" });
  });
  it("supports all Nepal without enumerating cities and blocks placeholder contacts", () => {
    expect(commerceSettingsSchema.safeParse({ ...settings, deliveryCoverage: "nepal", deliveryCities: [] }).success).toBe(true);
    expect(commerceSettingsSchema.safeParse({ ...settings, supportPhone: "Contact pending" }).success).toBe(false);
    expect(commerceSettingsSchema.safeParse({ ...settings, enabled: false, supportPhone: "Contact pending" }).success).toBe(true);
    expect(customerSchema.safeParse({ name: "Buyer", email: "buyer@example.com", phone: "9800000000", deliveryAddress: { street: "12 Main Street", city: "Dharan", district: "Sunsari", country: "IN" } }).success).toBe(false);
  });
});
