import { describe, expect, it } from "vitest";
import { isContactPhone } from "@/core/commerce/contact";
import { customerSchema } from "@/core/commerce/order-schema";
describe("Delivery contact validation", () => {
  it("accepts dialable formatted numbers and rejects contact placeholders", () => {
    expect(isContactPhone("+977 9812345678")).toBe(true);
    expect(isContactPhone("01-5551234")).toBe(true);
    expect(isContactPhone("Contact pending")).toBe(false);
    expect(isContactPhone("placeholder1234567")).toBe(false);
    expect(isContactPhone("123")).toBe(false);
  });
  it("requires a usable customer phone for COD contact", () => {
    const customer = { name: "Buyer", email: "buyer@example.com", phone: "Contact pending" };
    expect(customerSchema.safeParse(customer).success).toBe(false);
    expect(customerSchema.safeParse({ ...customer, phone: "+9779812345678" }).success).toBe(true);
  });
});
