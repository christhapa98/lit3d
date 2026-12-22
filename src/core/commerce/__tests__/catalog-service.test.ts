import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ModelDetail } from "@/core/commerce/types";
const mocks = vi.hoisted(() => ({ models: vi.fn(), model: vi.fn(), settings: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/commerce/makerworld", () => ({ getModels: mocks.models, getModel: mocks.model }));
vi.mock("@/core/commerce/settings", () => ({ getSettings: mocks.settings }));
import { catalogOffer, getCatalog, modelOffer } from "@/core/commerce/catalog-service";

const model: ModelDetail = { id: "12", title: "Tray", image: null, slug: "tray", creator: "Maker", likes: 0, downloads: 0, images: [], description: "", tags: [], license: "", sourceUrl: "https://makerworld.com/en/models/12", profiles: [{ id: "31", title: "PLA", seconds: 3600, grams: 100, materials: ["PLA"], printers: [], plates: 1 }] };
const settings = { approvedModelIds: ["12"], pricing: { materialPerGram: 2, machinePerHour: 50, setup: 10, markupPercent: 25, minimum: 100, leadDays: 3 }, business: { name: "Studio", address: "Pickup", email: "studio@example.com" } };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.models.mockResolvedValue({ models: [model], total: 1 });
  mocks.model.mockResolvedValue(model);
  mocks.settings.mockResolvedValue(settings);
});

describe("Catalog buying information", () => {
  it("uses the cheapest valid profile and preserves that profile's material and time", () => {
    const offer = catalogOffer({ ...model, profiles: [...model.profiles, { ...model.profiles[0], id: "32", grams: 20, seconds: 1800, materials: ["PETG"] }] }, settings);
    expect(offer.estimate).toEqual({ unitMinor: 10000, materials: ["PETG"], printHours: 0.5, leadDays: 3 });
  });
  it("shows profile prices without per-model approval", () => {
    expect(catalogOffer(model, { ...settings, approvedModelIds: [] }).estimate?.unitMinor).toBe(32500);
  });
  it("omits estimates when profiles have invalid weight or duration", () => {
    const offer = catalogOffer({ ...model, profiles: [{ ...model.profiles[0], grams: 0 }, { ...model.profiles[0], seconds: Infinity }] }, settings);
    expect(offer.estimate).toBeUndefined();
  });
  it("enriches all listings with profile pricing", async () => {
    mocks.models.mockResolvedValue({ models: [model, { ...model, id: "13" }], total: 2 });
    const result = await getCatalog("tray", "score", 20);
    expect(mocks.models).toHaveBeenCalledWith("tray", "score", 20);
    expect(mocks.model).toHaveBeenCalledTimes(2);
    expect(result.models[0].offer.estimate?.unitMinor).toBe(32500);
    expect(result.models[1].offer.approved).toBe(true);
  });
  it("keeps the catalog available when studio settings are missing", async () => {
    mocks.settings.mockRejectedValue(new Error("SETUP_REQUIRED"));
    const result = await getCatalog();
    expect(result.models[0].offer).toEqual({ approved: true, configured: false });
    expect(mocks.model).not.toHaveBeenCalled();
  });
  it("keeps listings available without fabricated prices when detail fetching fails", async () => {
    mocks.model.mockRejectedValue(new Error("SOURCE_UNAVAILABLE"));
    const result = await getCatalog();
    expect(result.models[0].offer).toEqual({ approved: true, configured: true });
  });
  it("only enriches the requested featured models and preserves the total", async () => {
    mocks.models.mockResolvedValue({ models: [model, { ...model, id: "13" }], total: 100 });
    const result = await getCatalog("", "score", 0, 1);
    expect(result.models).toHaveLength(1);
    expect(result.total).toBe(100);
  });
  it("returns listings without waiting for slow model details", async () => {
    vi.useFakeTimers();
    mocks.model.mockReturnValue(new Promise(() => undefined));
    const pending = getCatalog();
    await vi.advanceTimersByTimeAsync(1500);
    const result = await pending;
    expect(result.models[0].offer).toEqual({ approved: true, configured: true });
    vi.useRealTimers();
  });
  it("skips detail fetches when the caller streams prices separately", async () => {
    const result = await getCatalog("organizer", "downloadCount", 0, 4, false);
    expect(mocks.model).not.toHaveBeenCalled();
    expect(result.models[0].offer).toEqual({ approved: true, configured: true });
  });
});

describe("Streamed starting price", () => {
  it("prices one model from its cheapest profile", async () => {
    expect((await modelOffer("12", settings as never)).estimate?.unitMinor).toBe(32500);
  });
  it("reports unconfigured pricing without fetching details", async () => {
    expect(await modelOffer("12", null)).toEqual({ approved: true, configured: false });
    expect(mocks.model).not.toHaveBeenCalled();
  });
});
