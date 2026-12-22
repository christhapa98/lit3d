import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ model: vi.fn(), settings: vi.fn(), auth: vi.fn(), db: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: mocks.db }));
vi.mock("@/core/commerce/makerworld", () => ({ getModel: mocks.model, getModels: vi.fn() }));
vi.mock("@/core/commerce/settings", () => ({ getSettings: mocks.settings, invalidateSettings: vi.fn() }));
import { commerceSettings, salesOffer } from "@/core/commerce/__tests__/sales-fixture";
import { saveSettings } from "@/core/commerce/admin-service";
import { catalogOffer } from "@/core/commerce/catalog-service";
import { quote } from "@/core/commerce/order-service";
import { getSalesProducts } from "@/core/commerce/sales-service";
import { settingsSchema } from "@/core/commerce/settings-schema";
import { newStudioProfileId, withStudioProfiles } from "@/core/commerce/studio-profiles";
import type { ModelDetail } from "@/core/commerce/types";

const own = { id: "900000000001", modelId: "12", title: "Studio PLA", material: "PLA", printer: "A1", grams: 100, hours: 1 };
const model: ModelDetail = { id: "12", title: "Organizer", slug: "", image: null, images: [], creator: "", downloads: 0, likes: 0, description: "", tags: [], license: "", sourceUrl: "https://makerworld.com/en/models/12", profiles: [] };
const settings = { approvedModelIds: ["12"], studioProfiles: [own], pricing: { materialPerGram: 2, machinePerHour: 50, setup: 10, markupPercent: 25, minimum: 100, leadDays: 3 }, business: { name: "Studio", email: "studio@lit3d.test", address: "Kathmandu" } };
const line = { modelId: "12", profileId: own.id, quantity: 2 };
beforeEach(() => { vi.resetAllMocks(); mocks.model.mockResolvedValue(model); mocks.settings.mockResolvedValue(settings); });

describe("Studio print profiles", () => {
  it("gives a model without source profiles an orderable, labelled profile", () => {
    expect(withStudioProfiles(model, settings).profiles).toEqual([expect.objectContaining({ id: own.id, seconds: 3600, grams: 100, materials: ["PLA"], printers: ["A1"], studio: true })]);
    expect(model.profiles).toEqual([]);
  });
  it("keeps creator profiles first and ignores other models", () => {
    const source = { id: "31", title: "Creator", seconds: 60, grams: 1, materials: ["PLA"], printers: [], plates: 1 };
    expect(withStudioProfiles({ ...model, profiles: [source] }, settings).profiles.map(profile => profile.id)).toEqual(["31", own.id]);
    expect(withStudioProfiles({ ...model, id: "13" }, { ...settings, approvedModelIds: ["12", "13"] }).profiles).toEqual([]);
  });
  it("shows the same price in the catalog and the order quote", async () => {
    expect(catalogOffer(model, settings).estimate?.unitMinor).toBe(32500);
    const result = await quote({ items: [line] });
    expect(result.totalMinor).toBe(65000);
    expect(result.items[0]).toMatchObject({ profileTitle: "Studio PLA", grams: 100, seconds: 3600 });
  });
  it("offers and accepts nothing once the model is no longer approved", async () => {
    const revoked = { ...settings, approvedModelIds: [] };
    mocks.settings.mockResolvedValue(revoked);
    expect(catalogOffer(model, revoked).estimate).toBeUndefined();
    await expect(quote({ items: [line] })).rejects.toThrow("PROFILE_UNAVAILABLE");
  });
  it("can back a fixed-price product when saving, listing and quoting", async () => {
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "configured"); vi.stubEnv("CLERK_SECRET_KEY", "configured"); vi.stubEnv("CLERK_ADMIN_USER_IDS", "admin");
    mocks.auth.mockResolvedValue({ userId: "admin" });
    const upsert = vi.fn().mockResolvedValue({ error: null });
    mocks.db.mockReturnValue({ from: () => ({ upsert }) });
    const value = { ...settings, commerce: { ...commerceSettings, offers: [{ ...salesOffer, profileId: own.id }] } };
    mocks.settings.mockResolvedValue(value);
    await expect(saveSettings(value)).resolves.toEqual({ saved: true });
    expect(upsert.mock.calls[0][0].value.studioProfiles).toEqual([own]);
    expect(await getSalesProducts()).toHaveLength(1);
    expect((await quote({ items: [{ ...line, sku: salesOffer.sku, color: "Black" }] })).items[0].unitMinor).toBe(salesOffer.unitMinor);
    vi.unstubAllEnvs();
  });
});

describe("Studio profile settings", () => {
  const issues = (change: object) => settingsSchema.safeParse({ ...settings, ...change }).error?.issues.map(issue => issue.path.join("."));
  it("accepts settings saved before studio profiles existed", () => {
    expect(issues({ studioProfiles: undefined })).toBeUndefined();
    expect(issues({})).toBeUndefined();
  });
  it("rejects unapproved models, missing measurements and duplicate IDs", () => {
    expect(issues({ approvedModelIds: [] })).toEqual(["studioProfiles.0.modelId"]);
    expect(issues({ studioProfiles: [{ ...own, grams: NaN, hours: 0 }] })).toEqual(["studioProfiles.0.grams", "studioProfiles.0.hours"]);
    expect(issues({ studioProfiles: [own, own] })).toEqual(["studioProfiles"]);
  });
  it("generates distinct IDs that carts and orders accept", () => {
    const ids = Array.from({ length: 200 }, newStudioProfileId);
    expect(new Set(ids).size).toBe(200);
    for (const id of ids) expect(id).toMatch(/^9\d{11}$/);
  });
});
