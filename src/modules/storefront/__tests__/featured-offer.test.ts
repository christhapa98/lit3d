import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ settings: vi.fn(), offer: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/commerce/settings", () => ({ getSettings: mocks.settings }));
vi.mock("@/core/commerce/catalog-service", () => ({ modelOffer: mocks.offer }));
import { getFeaturedOffer } from "@/modules/storefront/data/get-featured-offer";
beforeEach(() => vi.resetAllMocks());

describe("Streamed homepage prices", () => {
  it("prices a featured model with a longer streaming budget", async () => {
    const settings = { pricing: {} };
    mocks.settings.mockResolvedValue(settings);
    mocks.offer.mockResolvedValue({ approved: true, configured: true });
    await getFeaturedOffer("12");
    expect(mocks.offer).toHaveBeenCalledWith("12", settings, 6000);
  });
  it("shows pricing as pending when studio settings are missing", async () => {
    mocks.settings.mockRejectedValue(new Error("SETUP_REQUIRED"));
    await getFeaturedOffer("12");
    expect(mocks.offer).toHaveBeenCalledWith("12", null, 6000);
  });
});

