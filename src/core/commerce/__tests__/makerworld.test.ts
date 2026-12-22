import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

import { getModels, getModel, SourceError, _resetCatalogCache } from "@/core/commerce/makerworld";
import { HttpError, apiClient } from "@/core/network";

function mockApiResponse<T>(data: T) {
  return {
    data,
    status: 200,
    statusText: "OK",
    headers: new Headers(),
    raw: new Response(JSON.stringify(data)),
  };
}

describe("makerworld service", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    _resetCatalogCache();
  });

  it("fetches and maps models from the Bambu contest catalog", async () => {
    const mockDesign = {
      id: 991,
      title: "Rocket Stand",
      slug: "rocket-stand",
      coverUrl: "https://makerworld.bblmw.com/cover.png",
      designCreator: { name: "Builder" },
      downloadCount: 50,
      likeCount: 120,
      hotScore: 150,
    };

    vi.spyOn(apiClient, "get").mockImplementation(async (url: string) => {
      if (url.includes("contest/list")) {
        return mockApiResponse({
          hits: [
            {
              hotDesigns: [mockDesign],
              awardedDesigns: [],
            },
          ],
        });
      }
      throw new Error("HTTP 403 Forbidden");
    });

    const result = await getModels();
    expect(result.models.length).toBeGreaterThan(0);
    expect(result.models[0].id).toBe("991");
    expect(result.models[0].title).toBe("Rocket Stand");
  });

  it("filters models by keyword in search", async () => {
    const design1 = {
      id: 101,
      title: "Mini Christmas Tree",
      slug: "mini-tree",
      coverUrl: "https://makerworld.bblmw.com/tree.png",
      designCreator: { name: "Santa" },
      downloadCount: 200,
      likeCount: 50,
    };
    const design2 = {
      id: 102,
      title: "Desk Pen Holder",
      slug: "pen-holder",
      coverUrl: "https://makerworld.bblmw.com/pen.png",
      designCreator: { name: "OfficeGuy" },
      downloadCount: 10,
      likeCount: 2,
    };

    vi.spyOn(apiClient, "get").mockImplementation(async (url: string) => {
      if (url.includes("contest/list")) {
        return mockApiResponse({
          hits: [
            {
              hotDesigns: [design1, design2],
              awardedDesigns: [],
            },
          ],
        });
      }
      throw new Error("HTTP 403 Forbidden");
    });

    const results = await getModels("Christmas");
    expect(results.models.length).toBe(1);
    expect(results.models[0].title).toBe("Mini Christmas Tree");
  });

  it("returns an empty list when keyword matches nothing", async () => {
    vi.spyOn(apiClient, "get").mockImplementation(async (url: string) => {
      if (url.includes("contest/list")) {
        return mockApiResponse({
          hits: [
            {
              hotDesigns: [{ id: 1, title: "Phone Stand", coverUrl: "https://makerworld.bblmw.com/stand.png" }],
              awardedDesigns: [],
            },
          ],
        });
      }
      throw new Error("HTTP 403");
    });

    const results = await getModels("NonexistentQueryX99");
    expect(results.models).toEqual([]);
    expect(results.total).toBe(0);
  });

  it("fetches model detail by id", async () => {
    const rawDetail = {
      id: 555,
      title: "Detailed Lamp",
      slug: "detailed-lamp",
      cover: "https://makerworld.bblmw.com/lamp.png",
      designCreator: { name: "LampMaker" },
      instances: [
        {
          id: 777,
          title: "Default 0.2mm",
          prediction: 1800,
          weight: 45,
        },
      ],
    };

    vi.spyOn(apiClient, "get").mockImplementation(async (url: string) => {
      if (url.includes("design/555")) {
        return mockApiResponse(rawDetail);
      }
      throw new Error("Not found");
    });

    const model = await getModel("555");
    expect(model.id).toBe("555");
    expect(model.title).toBe("Detailed Lamp");
    expect(model.profiles.length).toBe(1);
    expect(model.profiles[0].seconds).toBe(1800);
    expect(model.profiles[0].grams).toBe(45);
  });

  it("paginates models with offset", async () => {
    const designs = Array.from({ length: 30 }, (_, i) => ({
      id: i + 1,
      title: `Model ${i + 1}`,
      coverUrl: "https://makerworld.bblmw.com/img.png",
    }));

    vi.spyOn(apiClient, "get").mockImplementation(async (url: string) => {
      if (url.includes("contest/list")) {
        return mockApiResponse({
          hits: [{ hotDesigns: designs, awardedDesigns: [] }],
        });
      }
      throw new Error("HTTP 403");
    });

    const page1 = await getModels("", "score", 0);
    expect(page1.models.length).toBe(20);
    expect(page1.total).toBe(30);
    expect(page1.models[0].id).toBe("1");

    const page2 = await getModels("", "score", 20);
    expect(page2.models.length).toBe(10);
    expect(page2.total).toBe(30);
    expect(page2.models[0].id).toBe("21");
  });

  it("throws SourceError for invalid ID", async () => {
    await expect(getModel("not-a-number")).rejects.toThrow(SourceError);
  });
});


const contests = (...designs: Array<{ id: number; title: string }>) => mockApiResponse({ hits: [{ hotDesigns: designs, awardedDesigns: [] }] });
const contestCalls = (get: { mock: { calls: unknown[][] } }) => get.mock.calls.filter(([url]) => String(url).includes("contest/list")).length;

describe("Catalog request reuse", () => {
  beforeEach(() => { vi.restoreAllMocks(); _resetCatalogCache(); });

  it("shares concurrent identical requests and normalizes equivalent searches", async () => {
    const get = vi.spyOn(apiClient, "get").mockResolvedValue(contests({ id: 12, title: "Desk tray" }));
    const results = await Promise.all([getModels(" desk ", "invalid"), getModels("desk", "score")]);
    expect(contestCalls(get)).toBe(8);
    expect(results[0]).toEqual(results[1]);
  });

  it("returns stale listings immediately and refreshes them once in the background", async () => {
    let now = 1000000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    let title = "Original";
    const get = vi.spyOn(apiClient, "get").mockImplementation(async () => contests({ id: 12, title }));
    await getModels();
    now += 6 * 60 * 1000;
    title = "Updated";
    expect((await getModels()).models[0].title).toBe("Original");
    expect((await getModels()).models[0].title).toBe("Original");
    await vi.waitFor(async () => { expect((await getModels()).models[0].title).toBe("Updated"); });
    expect(contestCalls(get)).toBe(16);
  });

  it("does not serve stale data beyond the maximum age when the source is unavailable", async () => {
    let now = 1000000;
    vi.spyOn(Date, "now").mockImplementation(() => now);
    const get = vi.spyOn(apiClient, "get").mockResolvedValue(contests({ id: 12, title: "Old" }));
    await getModels();
    now += 16 * 60 * 1000;
    get.mockRejectedValue(new Error("Offline"));
    await expect(getModels()).rejects.toThrow(SourceError);
  });

  it("shares one contest catalog across different searches", async () => {
    const get = vi.spyOn(apiClient, "get").mockResolvedValue(contests({ id: 12, title: "Desk tray" }, { id: 13, title: "Phone stand" }));
    const [desk, phone] = await Promise.all([getModels("desk"), getModels("phone")]);
    expect(desk.models[0].id).toBe("12");
    expect(phone.models[0].id).toBe("13");
    await getModels("tray");
    expect(contestCalls(get)).toBe(8);
  });

  it("allows retrying after a failed request rather than retaining a rejected promise", async () => {
    const get = vi.spyOn(apiClient, "get").mockRejectedValue(new Error("Offline"));
    await expect(getModels()).rejects.toThrow(SourceError);
    get.mockResolvedValue(contests({ id: 12, title: "Recovered" }));
    expect((await getModels()).models[0].title).toBe("Recovered");
  });
});

describe("Bambu Lab API only", () => {
  beforeEach(() => { vi.restoreAllMocks(); _resetCatalogCache(); });
  const detail = { id: 777, title: "Hinge", instances: [{ id: 1, title: "PLA", prediction: 600, weight: 10 }] };

  it("never requests the MakerWorld website for listings or details", async () => {
    const get = vi.spyOn(apiClient, "get").mockImplementation(async url => url.includes("contest/list") ? contests({ id: 777, title: "Hinge" }) : mockApiResponse(detail));
    await getModels("hinge");
    await getModel("777");
    const urls = get.mock.calls.map(([url]) => String(url));
    expect(urls.every(url => url.startsWith("https://api.bambulab.com/v1/design-service/"))).toBe(true);
    expect(urls).toContain("https://api.bambulab.com/v1/design-service/design/777");
  });

  it("fetches a model detail with a single request", async () => {
    const get = vi.spyOn(apiClient, "get").mockResolvedValue(mockApiResponse(detail));
    expect((await getModel("777")).title).toBe("Hinge");
    expect(get).toHaveBeenCalledTimes(1);
  });

  it("reports the source as unavailable when the Bambu API fails", async () => {
    vi.spyOn(apiClient, "get").mockRejectedValue(new HttpError("Down", 503, "Unavailable"));
    await expect(getModel("777")).rejects.toThrow(SourceError);
  });

  it("rejects a record whose id does not match the request", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue(mockApiResponse({ ...detail, id: 1 }));
    await expect(getModel("777")).rejects.toThrow(SourceError);
  });
});

describe("Shared listing cache", () => {
  beforeEach(() => { vi.restoreAllMocks(); _resetCatalogCache(); });

  it("keeps serving listings when the cross-request cache is unavailable", async () => {
    // Outside a Next.js request the shared cache falls back to a direct source call.
    vi.spyOn(apiClient, "get").mockResolvedValue(contests({ id: 12, title: "Desk tray" }));
    expect((await getModels("desk")).models[0].title).toBe("Desk tray");
  });
});
