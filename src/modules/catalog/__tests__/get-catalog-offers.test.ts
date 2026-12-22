import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ settings: vi.fn(), offer: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/commerce/settings", () => ({ getSettings: mocks.settings }));
vi.mock("@/core/commerce/catalog-service", () => ({ modelOffer: mocks.offer }));
import { getCatalogOffers, streamedOfferCount } from "@/modules/catalog/data/get-catalog-offers";

const priced = { approved: true, configured: true, estimate: { unitMinor: 500, materials: ["PLA"], printHours: 1, leadDays: 3 } };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.settings.mockResolvedValue({ pricing: {} });
  mocks.offer.mockResolvedValue(priced);
});

describe("Streamed catalog prices", () => {
  it("returns a price promise per leading card without waiting for any of them", async () => {
    const ids = Array.from({ length: 12 }, (_, i) => String(i + 1));
    const offers = getCatalogOffers(ids);
    expect(Object.keys(offers)).toEqual(ids.slice(0, streamedOfferCount));
    expect(await offers["1"]).toEqual(priced);
  });
  it("reads settings once for all cards", async () => {
    await Promise.all(Object.values(getCatalogOffers(["1", "2", "3"])));
    expect(mocks.settings).toHaveBeenCalledTimes(1);
    expect(mocks.offer).toHaveBeenCalledWith("2", { pricing: {} }, 6000);
  });
  it("prices without settings when the studio is not set up", async () => {
    mocks.settings.mockRejectedValue(new Error("SETUP_REQUIRED"));
    await getCatalogOffers(["1"])["1"];
    expect(mocks.offer).toHaveBeenCalledWith("1", null, 6000);
  });
});
