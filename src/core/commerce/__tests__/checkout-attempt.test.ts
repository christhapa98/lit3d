import { webcrypto } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkoutAttempt, clearCheckoutAttempt } from "@/core/commerce/checkout-attempt";
beforeEach(() => { vi.stubGlobal("crypto", webcrypto); sessionStorage.clear(); });
afterEach(() => vi.unstubAllGlobals());
describe("Durable checkout retries", () => {
  it("keeps the same request ID after a reload without storing personal details", async () => {
    const signature = JSON.stringify({ email: "private@example.com", address: "12 Main Street", amount: 10000 });
    const first = await checkoutAttempt(signature);
    expect(await checkoutAttempt(signature)).toEqual(first);
    const stored = sessionStorage.getItem("lit3d-checkout-attempt")!;
    expect(stored).not.toContain("private@example.com"); expect(stored).not.toContain("Main Street");
  });
  it("rotates the attempt after changed contents and after success", async () => {
    const first = await checkoutAttempt("original");
    expect((await checkoutAttempt("changed", first)).id).not.toBe(first.id);
    clearCheckoutAttempt(); expect((await checkoutAttempt("original")).id).not.toBe(first.id);
  });
  it("still retries safely when browser storage is unavailable or corrupted", async () => {
    sessionStorage.setItem("lit3d-checkout-attempt", "malformed");
    const storage = { getItem: () => { throw new Error("disabled"); }, setItem: () => { throw new Error("disabled"); }, removeItem: () => { throw new Error("disabled"); } } as unknown as Storage;
    const first = await checkoutAttempt("original", undefined, storage);
    expect(await checkoutAttempt("original", first, storage)).toEqual(first);
    expect(() => clearCheckoutAttempt(storage)).not.toThrow();
  });
});
