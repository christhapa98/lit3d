import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ catalog: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/commerce/catalog-service", () => ({ getCatalog: mocks.catalog }));
import { getFeaturedModels } from "@/modules/storefront/data/get-featured-models";
beforeEach(() => vi.resetAllMocks());

describe("Homepage collection availability", () => {
  it("returns catalog offers with their actual approval and estimate data", async () => {
    const models = [{ id: "12", title: "Organizer", offer: { approved: false, configured: true } }];
    mocks.catalog.mockResolvedValue({ models, total: 20 });
    expect(await getFeaturedModels()).toEqual(models);
  });
  it("keeps source outages separate from genuine empty collections", async () => {
    mocks.catalog.mockRejectedValueOnce(new Error("SOURCE_UNAVAILABLE"));
    expect(await getFeaturedModels()).toBeNull();
    mocks.catalog.mockResolvedValueOnce({ models: [], total: 0 });
    expect(await getFeaturedModels()).toEqual([]);
  });
  it("loads listings without blocking on prices, which stream per card", async () => {
    mocks.catalog.mockResolvedValue({ models: [], total: 0 });
    await getFeaturedModels();
    expect(mocks.catalog).toHaveBeenCalledWith("organizer", "downloadCount", 0, 4, false);
  });
});
