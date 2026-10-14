import { describe, expect, it } from "vitest";
import { calculateTax } from "@/core/commerce/tax";
describe("Configured order tax", () => { it("rounds to integer minor units and keeps the reviewed gross total", () => { expect(calculateTax(10005, 1300)).toEqual({ subtotalMinor: 10005, taxMinor: 1301, totalMinor: 11306 }); expect(calculateTax(10005, 0).totalMinor).toBe(10005); }); it("rejects unsafe totals and invalid rates", () => { expect(() => calculateTax(Number.MAX_SAFE_INTEGER, 10000)).toThrow("INVALID_ORDER"); expect(() => calculateTax(100, -1)).toThrow("INVALID_ORDER"); }); });
