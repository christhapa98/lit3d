import { describe, it, expect } from "vitest";
import { estimate } from "@/core/commerce/pricing";
import { orderSchema } from "@/core/commerce/order-schema";
const p = { id: "1", title: "Profile", seconds: 3600, grams: 100, materials: ["PLA"], printers: ["A1"], plates: 1 };
const rates = { materialPerGram: 2, machinePerHour: 50, setup: 10, markupPercent: 25, minimum: 100, leadDays: 3 };
describe("NPR print quotes", () => {
    it("includes material, machine time, setup and markup in minor units", () => { expect(estimate(p, 2, rates)).toEqual({ unitMinor: 32500, totalMinor: 65000, printHours: 2, quantity: 2 }); });
    it("applies the minimum per printed unit", () => { expect(estimate({ ...p, grams: 1, seconds: 1 }, 3, { ...rates, minimum: 200 }).totalMinor).toBe(60000); });
    it.each([0, 21, 1.5, NaN])("rejects invalid quantity %s", n => { expect(() => estimate(p, n, rates)).toThrow(); });
    it("rejects missing time, negative rates, and unsafe totals", () => { expect(() => estimate({ ...p, seconds: 0 }, 1, rates)).toThrow(); expect(() => estimate(p, 1, { ...rates, materialPerGram: -1 })).toThrow(); expect(() => estimate(p, 1, { ...rates, minimum: Number.MAX_VALUE })).toThrow(); });
    it("distinguishes missing store pricing from invalid profile data", () => { expect(() => estimate(p, 1, { ...rates, materialPerGram: 0, machinePerHour: 0, setup: 0, minimum: 0 })).toThrow("PRICING_NOT_CONFIGURED"); });
    it("requires a confirmed total and idempotency key at checkout", () => { expect(orderSchema.safeParse({ items: [{ modelId: "1", profileId: "2", quantity: 1 }], customer: { name: "Test Buyer", email: "buyer@example.com", phone: "9800000000" } }).success).toBe(false); });
});
