import { beforeEach, describe, expect, it, vi } from "vitest";
import { commerceSettings, salesOffer } from "@/core/commerce/__tests__/sales-fixture";
import { commerceSettingsSchema, isOfferAvailable } from "@/core/commerce/storefront-settings";
const mocks = vi.hoisted(() => ({ model: vi.fn(), settings: vi.fn(), db: vi.fn(), auth: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/commerce/makerworld", () => ({ getModel: mocks.model }));
vi.mock("@/core/commerce/settings", () => ({ getSettings: mocks.settings }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: mocks.db }));
vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
import { quote, placeOrder, getOrders } from "@/core/commerce/order-service";
import { getSalesProducts } from "@/core/commerce/sales-service";
const settings = { commerce: commerceSettings, approvedModelIds: ["12"], pricing: { materialPerGram: 0, machinePerHour: 0, setup: 0, markupPercent: 0, minimum: 0, leadDays: 1 }, business: { name: "Studio", address: "Test", email: "studio@example.com" } };
const input = { items: [{ modelId: "12", profileId: "31", quantity: 2, sku: "tray-small", color: "Black" }] };
beforeEach(() => { vi.resetAllMocks(); mocks.settings.mockResolvedValue(settings); mocks.model.mockResolvedValue({ id: "12", title: "Source title", sourceUrl: "https://makerworld.com/en/models/12", image: null, profiles: [{ id: "31", title: "PLA", grams: 40, seconds: 3600, materials: ["PLA"] }] }); mocks.auth.mockResolvedValue({ userId: "user" }); vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "test"); vi.stubEnv("CLERK_SECRET_KEY", "test"); });
describe("Sellable offers", () => {
  it("uses studio SKU pricing, selection and fulfillment rather than browser prices", async () => { const q = await quote(input); expect(q.totalMinor).toBe(65000); expect(q.leadDays).toBe(3); expect(q.items[0]).toMatchObject({ title: "Studio tray", sku: "tray-small", color: "Black", printHours: 2 }); expect(q.fulfillment?.city).toBe("Patan"); });
  it("rejects unavailable colors, unlisted profiles, expired permissions and capacity overflow", async () => {
    await expect(quote({ items: [{ ...input.items[0], color: "Red" }] })).rejects.toThrow("PRODUCT_UNAVAILABLE");
    mocks.settings.mockResolvedValue({ ...settings, commerce: { ...commerceSettings, offers: [{ ...salesOffer, licenseExpires: "2000-01-01" }] } });
    await expect(quote(input)).rejects.toThrow("PRODUCT_UNAVAILABLE");
    mocks.settings.mockResolvedValue({ ...settings, commerce: { ...commerceSettings, maxOrderHours: 1 } });
    await expect(quote(input)).rejects.toThrow("CAPACITY_EXCEEDED");
  });
  it("keeps products hidden while sales are disabled and omits unavailable source profiles", async () => {
    mocks.settings.mockResolvedValue({ ...settings, commerce: { ...commerceSettings, enabled: false } }); expect(await getSalesProducts()).toEqual([]); expect(mocks.model).not.toHaveBeenCalled();
    mocks.settings.mockResolvedValue(settings); mocks.model.mockRejectedValue(new Error("SOURCE_UNAVAILABLE")); expect(await getSalesProducts()).toEqual([]);
  });
  it("requires policies before inserting an order", async () => {
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: null }) }; mocks.db.mockReturnValue({ from: () => query });
    await expect(placeOrder({ ...input, requestId: "8cf3773e-6532-497b-a3fd-a59e08ee98d2", expectedTotalMinor: 65000, customer: { name: "Buyer", email: "b@example.com", phone: "9800000000" } })).rejects.toThrow("POLICIES_REQUIRED");
  });
  it("does not expose internal production notes through customer order reads", async () => {
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(), range: vi.fn().mockResolvedValue({ data: [{ production: { note: "private", operator: "private", readyDate: "2026-10-20" } }] }) }; mocks.db.mockReturnValue({ from: () => query });
    expect((await getOrders())[0].production).toMatchObject({ note: "", operator: "", readyDate: "2026-10-20" });
  });
});
describe("Launch configuration", () => {
  it("permits a disabled draft but requires real instructions and an active offer before enabling", () => {
    expect(commerceSettingsSchema.safeParse({ ...commerceSettings, enabled: false, paymentInstructions: "", offers: [] }).success).toBe(true);
    expect(commerceSettingsSchema.safeParse({ ...commerceSettings, paymentInstructions: "", offers: [] }).success).toBe(false);
  });
  it("rejects duplicate SKUs and invalid permission dates", () => {
    expect(commerceSettingsSchema.safeParse({ ...commerceSettings, offers: [salesOffer, salesOffer] }).success).toBe(false);
    expect(commerceSettingsSchema.safeParse({ ...commerceSettings, offers: [{ ...salesOffer, licenseExpires: "2026-99-99" }] }).success).toBe(false);
    expect(isOfferAvailable({ ...salesOffer, active: false }, ["12"])).toBe(false);
  });
});
