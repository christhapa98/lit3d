import { describe, it, expect, vi } from "vitest";

vi.mock("@/core/commerce/catalog-service", () => ({
  getCatalog: vi.fn(async (keyword: string, sort: string, offset: number) => ({
    models: [{ id: "101", title: `Result for ${keyword || "all"} offset ${offset}` }],
    total: 100,
  })),
}));

import { GET } from "../route";

describe("catalog API route", () => {
  it("parses query params and returns paginated models", async () => {
    const request = new Request("http://localhost:3000/api/catalog?q=baskets&sort=score&offset=20");
    const response = await GET(request);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.total).toBe(100);
    expect(json.models[0].title).toBe("Result for baskets offset 20");
  });

  it("handles missing query params with defaults", async () => {
    const request = new Request("http://localhost:3000/api/catalog");
    const response = await GET(request);
    expect(response.status).toBe(200);

    const json = await response.json();
    expect(json.models[0].title).toBe("Result for all offset 0");
  });
});
