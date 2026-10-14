import { beforeEach, describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({ auth: vi.fn(), db: vi.fn(), model: vi.fn(), settings: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: mocks.db }));
vi.mock("@/core/commerce/makerworld", () => ({ getModel: mocks.model }));
vi.mock("@/core/commerce/settings", () => ({ getSettings: mocks.settings }));
import { commerceSettings } from "@/core/commerce/__tests__/sales-fixture";
import { quote, placeOrder, getOrders } from "@/core/commerce/order-service";
const profile = { id: "31", title: "PLA", seconds: 3600, grams: 100, materials: ["PLA"], printers: [], plates: 1 };
const input = { acceptedPolicies: true, items: [{ modelId: "12", profileId: "31", quantity: 2 }], requestId: "8cf3773e-6532-497b-a3fd-a59e08ee98d2", expectedTotalMinor: 65000, customer: { name: "Buyer", email: "buyer@example.com", phone: "9800000000" } };
beforeEach(() => { vi.resetAllMocks(); vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "configured"); vi.stubEnv("CLERK_SECRET_KEY", "configured"); mocks.auth.mockResolvedValue({ userId: "user_one" }); mocks.model.mockResolvedValue({ id: "12", title: "Source title", image: null, sourceUrl: "https://makerworld.com/en/models/12", profiles: [profile], license: "Source license" }); mocks.settings.mockResolvedValue({ approvedModelIds: ["12"], pricing: { materialPerGram: 2, machinePerHour: 50, setup: 10, markupPercent: 25, minimum: 100, leadDays: 3 }, business: { name: "Studio", email: "studio@example.com", address: "Kathmandu" } }); });
describe("Trusted order creation", () => {
    it("gets configuration data and prices from trusted source/settings", async () => { const q = await quote(input); expect(q.totalMinor).toBe(65000); expect(q.items[0]).toMatchObject({ title: "Source title", grams: 100, quantity: 2 }); });
    it("quotes source models without an approval list and rejects duplicates", async () => { mocks.settings.mockResolvedValueOnce({ ...(await mocks.settings()), approvedModelIds: [] }); expect((await quote(input)).totalMinor).toBe(65000); await expect(quote({ items: [input.items[0], input.items[0]] })).rejects.toThrow("INVALID_ORDER"); });
    it("quotes source profiles while sales are enabled without requiring a SKU", async () => { mocks.settings.mockResolvedValue({ ...(await mocks.settings()), approvedModelIds: [], commerce: { ...commerceSettings, offers: [] } }); const q = await quote(input); expect(q.commerceEnabled).toBe(true); expect(q.items[0].sku).toBeUndefined(); expect(q.totalMinor).toBeGreaterThan(0); });
    it("prices delivery using trusted total printed weight and the customer destination", async () => { mocks.settings.mockResolvedValue({ ...(await mocks.settings()), commerce: { ...commerceSettings, paymentMethod: "cash_delivery", packagingGrams: 50, deliveryRateBands: [{ city: "Patan", maxWeightGrams: 300, feeMinor: 15000 }] } }); const q = await quote({ ...input, deliveryCity: "Patan" }); expect(q.deliveryWeightGrams).toBe(250); expect(q.deliveryFeeMinor).toBe(15000); expect(q.totalMinor).toBeGreaterThanOrEqual(80000); expect(q.deliveryFeePending).toBe(false); });
    it("keeps fulfillment available for correcting an unsupported destination", async () => { mocks.settings.mockResolvedValue({ ...(await mocks.settings()), commerce: { ...commerceSettings, paymentMethod: "cash_delivery", deliveryRateBands: [{ city: "Patan", maxWeightGrams: 300, feeMinor: 15000 }] } }); const q = await quote({ ...input, deliveryCity: "Pokhara" }); expect(q.deliveryUnavailable).toBe(true); expect(q.deliveryFeePending).toBe(true); expect(q.fulfillment?.paymentMethod).toBe("cash_delivery"); });
    it("refuses unauthenticated orders", async () => { mocks.auth.mockResolvedValue({ userId: null }); await expect(placeOrder(input)).rejects.toThrow("UNAUTHORIZED"); expect(mocks.db).not.toHaveBeenCalled(); });
    it("returns an existing order on submission retry", async () => { const stored = { id: "existing", user_id: "user_one", production: { readyDate: "2026-10-20", operator: "Private operator", printer: "Internal printer", note: "Internal note", paymentReference: "Private reference" } }; const builder = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: stored, error: null }) }; mocks.db.mockReturnValue({ from: () => builder }); expect(await placeOrder(input)).toEqual({ ...stored, production: { readyDate: "2026-10-20", operator: "", printer: "", note: "", paymentReference: "" } }); expect(mocks.model).not.toHaveBeenCalled(); expect(builder.eq).toHaveBeenCalledWith("user_id", "user_one"); });
    it("requires review when the current source quote changes", async () => { mocks.settings.mockResolvedValue({ ...(await mocks.settings()), commerce: commerceSettings }); const builder = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }) }; mocks.db.mockReturnValue({ from: () => builder }); await expect(placeOrder({ ...input, items: [{ ...input.items[0], sku: "tray-small", color: "Black" }], expectedTotalMinor: 1 })).rejects.toThrow("PRICE_CHANGED"); });
    it("scopes order reads to the verified Clerk user", async () => { const builder = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(), range: vi.fn().mockResolvedValue({ data: [], error: null }) }; mocks.db.mockReturnValue({ from: () => builder }); await getOrders(); expect(builder.eq).toHaveBeenCalledWith("user_id", "user_one"); });
});

describe("Delivery checkout", () => {
    const lines = [{ modelId: "12", profileId: "31", quantity: 2, sku: "tray-small", color: "Black" }];
    async function setup() {
        mocks.settings.mockResolvedValue({ ...(await mocks.settings()), commerce: { ...commerceSettings, paymentMethod: "cash_delivery", deliveryCities: ["Patan"], deliveryFeeMinor: 15000, deliveryInstructions: "Call before delivery" } });
        const builder = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }), insert: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { id: "new" }, error: null }) };
        mocks.db.mockReturnValue({ from: () => builder });
        return builder;
    }
    it("adds the trusted fee once and includes it in the policy snapshot", async () => {
        await setup(); const q = await quote({ items: lines });
        expect(q).toMatchObject({ subtotalMinor: 65000, deliveryFeeMinor: 15000, totalMinor: 80000, fulfillment: { paymentMethod: "cash_delivery", deliveryFeeMinor: 15000 } });
        mocks.settings.mockResolvedValue({ ...(await mocks.settings()), commerce: { ...(await mocks.settings()).commerce, deliveryFeeMinor: 20000 } });
        expect((await quote({ items: lines })).policyHash).not.toBe(q.policyHash);
    });
    it("refuses missing addresses and cities outside the configured area", async () => {
        await setup(); const q = await quote({ items: lines });
        const order = { ...input, items: lines, expectedTotalMinor: q.totalMinor, expectedPolicyHash: q.policyHash };
        await expect(placeOrder(order)).rejects.toThrow("DELIVERY_ADDRESS_REQUIRED");
        await expect(placeOrder({ ...order, customer: { ...input.customer, deliveryAddress: { street: "12 Main Street", city: "Pokhara" } } })).rejects.toThrow("DELIVERY_UNAVAILABLE");
    });
    it("stores the delivery address and server fee with the order", async () => {
        const builder = await setup(), q = await quote({ items: lines });
        await placeOrder({ ...input, items: lines, expectedTotalMinor: q.totalMinor, expectedPolicyHash: q.policyHash, customer: { ...input.customer, deliveryAddress: { street: "12 Main Street", city: "patan" } } });
        expect(builder.insert).toHaveBeenCalledWith(expect.objectContaining({ total_minor: 80000, customer: expect.objectContaining({ deliveryAddress: { street: "12 Main Street", city: "patan" } }), fulfillment: expect.objectContaining({ deliveryFeeMinor: 15000, paymentMethod: "cash_delivery" }) }));
    });
    it("accepts a complete nationwide address and rejects a missing district", async () => {
        const builder = await setup();
        mocks.settings.mockResolvedValue({ ...(await mocks.settings()), commerce: { ...(await mocks.settings()).commerce, deliveryCoverage: "nepal", deliveryCities: [] } });
        const q = await quote({ items: lines }), order = { ...input, items: lines, expectedTotalMinor: q.totalMinor, expectedPolicyHash: q.policyHash };
        await expect(placeOrder({ ...order, customer: { ...input.customer, deliveryAddress: { street: "12 Main Street", city: "Dharan", country: "NP" } } })).rejects.toThrow("DELIVERY_ADDRESS_REQUIRED");
        await placeOrder({ ...order, customer: { ...input.customer, deliveryAddress: { street: "12 Main Street", city: "Dharan", district: "Sunsari", country: "NP" } } });
        expect(builder.insert).toHaveBeenCalledWith(expect.objectContaining({ customer: expect.objectContaining({ deliveryAddress: expect.objectContaining({ district: "Sunsari", country: "NP" }) }) }));
    });
    it("does not reuse a stored request ID for a changed order or expose its fingerprint", async () => {
        const builder = await setup(), q = await quote({ items: lines });
        const order = { ...input, items: lines, expectedTotalMinor: q.totalMinor, expectedPolicyHash: q.policyHash, customer: { ...input.customer, deliveryAddress: { street: "12 Main Street", city: "Patan" } } };
        await placeOrder(order);
        const stored = builder.insert.mock.calls[0][0];
        builder.maybeSingle.mockResolvedValue({ data: stored, error: null });
        expect(await placeOrder(order)).not.toHaveProperty("request_hash");
        await expect(placeOrder({ ...order, customer: { ...order.customer, deliveryAddress: { street: "Changed Street 123", city: "Patan" } } })).rejects.toThrow("REQUEST_CHANGED");
    });
    it("snapshots privacy terms and requires review after changed production lead time", async () => {
        await setup(); const first = await quote({ items: lines });
        expect(first.fulfillment?.privacyPolicy).toBe(commerceSettings.privacyPolicy);
        mocks.settings.mockResolvedValue({ ...(await mocks.settings()), commerce: { ...(await mocks.settings()).commerce, offers: [{ ...commerceSettings.offers[0], leadDays: 7 }] } });
        const next = await quote({ items: lines });
        expect(next.totalMinor).toBe(first.totalMinor);
        expect(next.policyHash).not.toBe(first.policyHash);
    });
});
