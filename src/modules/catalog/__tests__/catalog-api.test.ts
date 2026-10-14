import { describe, expect, it, vi } from "vitest";
import { nextCatalogOffset, getCatalogPage } from "@/modules/catalog/data/catalog-api";
import type { ModelSummary } from "@/core/commerce/types";
const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/core/network", () => ({ apiClient: { get: mocks.get } }));
function page(ids: string[], total = 100) {
  return { models: ids.map(id => ({ id } as ModelSummary)), total };
}

describe("Catalog pagination", () => {
  it("stops on empty and duplicate-only pages", () => {
    expect(nextCatalogOffset(page([]), [page(["1"]), page([])], 1)).toBeUndefined();
    expect(nextCatalogOffset(page(["1"]), [page(["1"]), page(["1"])], 1)).toBeUndefined();
  });
  it("advances by the source page size when some results overlap", () => {
    expect(nextCatalogOffset(page(["1", "2"]), [page(["1"]), page(["1", "2"])], 1)).toBe(3);
  });
  it("stops at the current total, including when the source total shrinks", () => {
    expect(nextCatalogOffset(page(["2"], 2), [page(["1"]), page(["2"], 2)], 1)).toBeUndefined();
  });
  it("loads via the shared API client and forwards cancellation", async () => {
    const data = page(["1"]);
    mocks.get.mockResolvedValue({ data });
    const signal = new AbortController().signal;
    expect(await getCatalogPage("desk", "score", 20, signal)).toBe(data);
    expect(mocks.get).toHaveBeenCalledWith("/api/catalog", expect.objectContaining({ params: { q: "desk", sort: "score", offset: 20 }, signal, retries: 0 }));
  });
});
