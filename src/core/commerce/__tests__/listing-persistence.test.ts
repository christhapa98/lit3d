import { beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ persisted: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/lib/shared-cache", () => ({
  sharedCache: (fn: (...args: string[]) => Promise<unknown>, keyParts: string[]) => (...args: string[]) => { mocks.persisted(keyParts[0], ...args); return fn(...args); },
}));
import { getModels, _resetCatalogCache } from "@/core/commerce/makerworld";
import { apiClient } from "@/core/network";
beforeEach(() => {
  vi.restoreAllMocks(); mocks.persisted.mockClear(); _resetCatalogCache();
  const designs = Array.from({ length: 30 }, (_, id) => ({ id: id + 1, title: `Model ${id}` }));
  vi.spyOn(apiClient, "get").mockResolvedValue({ data: { hits: [{ hotDesigns: designs, id: 1, title: "Hit" }], total: 1 } } as never);
});

it("persists the first storefront page", async () => {
  expect((await getModels()).models).toHaveLength(20);
  expect(mocks.persisted).toHaveBeenCalledWith("bambu-listings-v1", "", "score", "0");
});
it("keeps visitor searches and arbitrary offsets off the disk", async () => {
  await getModels("anything a visitor types");
  expect((await getModels("", "score", 20)).models).toHaveLength(10);
  await getModels("", "score", 987654);
  expect(mocks.persisted).not.toHaveBeenCalled();
});
