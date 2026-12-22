import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ settings: vi.fn(), model: vi.fn(), offer: vi.fn() }));
vi.mock("@/core/commerce/settings", () => ({ getSettings: mocks.settings }));
vi.mock("@/core/commerce/makerworld", () => ({ getModel: mocks.model }));
vi.mock("@/core/commerce/catalog-service", () => ({ catalogOffer: mocks.offer }));
import { GET } from "../route";

const priced = { approved: true, configured: true, estimate: { unitMinor: 500, materials: ["PLA"], printHours: 1, leadDays: 3 } };
const get = () => GET(new Request("http://localhost/api/catalog/offer?id=12"));

beforeEach(() => {
  vi.resetAllMocks();
  mocks.settings.mockResolvedValue({ pricing: {} });
  mocks.model.mockResolvedValue({ id: "12" });
  mocks.offer.mockReturnValue(priced);
});

describe("catalog offer API route", () => {
  it("returns the starting price for one model", async () => {
    const response = await get();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(priced);
    expect(mocks.model).toHaveBeenCalledWith("12");
  });
  it("reports a failed lookup as an error rather than a price-less offer", async () => {
    mocks.model.mockRejectedValue(new Error("SOURCE_UNAVAILABLE"));
    expect((await get()).status).toBe(503);
  });
  it("says pricing is not configured when settings are missing", async () => {
    mocks.settings.mockRejectedValue(new Error("SETUP_REQUIRED"));
    expect(await (await get()).json()).toEqual({ approved: true, configured: false });
    expect(mocks.model).not.toHaveBeenCalled();
  });
});
