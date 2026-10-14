import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { ModelSummary } from "@/core/commerce/types";
import { useCatalog } from "@/modules/catalog/hooks/use-catalog";
const mocks = vi.hoisted(() => ({ page: vi.fn() }));
vi.mock("@/modules/catalog/data/catalog-api", async importOriginal => ({
  ...await importOriginal<typeof import("@/modules/catalog/data/catalog-api")>(), getCatalogPage: mocks.page,
}));
const clients: QueryClient[] = [];
const model = (id: string) => ({ id, title: `Model ${id}` } as ModelSummary);
function catalog() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  clients.push(client);
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(() => useCatalog({ models: [model("1")], total: 3 }, "desk", "score"), { wrapper });
}
beforeEach(() => vi.resetAllMocks());
afterEach(() => { cleanup(); clients.splice(0).forEach(client => client.clear()); });

describe("Cached catalog pages", () => {
  it("uses server results immediately without refetching the first page", () => {
    const { result } = catalog();
    expect(result.current.models.map(model => model.id)).toEqual(["1"]);
    expect(mocks.page).not.toHaveBeenCalled();
  });
  it("reuses an in-flight load and does not show duplicate products", async () => {
    let resolve!: (value: { models: ModelSummary[]; total: number }) => void;
    mocks.page.mockImplementation(() => new Promise(done => { resolve = done; }));
    const { result } = catalog();
    act(() => { result.current.loadMore(); result.current.loadMore(); });
    expect(mocks.page).toHaveBeenCalledTimes(1);
    resolve({ models: [model("1"), model("2")], total: 3 });
    await waitFor(() => expect(result.current.models.map(model => model.id)).toEqual(["1", "2"]));
    expect(result.current.hasMore).toBe(false);
  });
  it("stops after an empty page rather than requesting it repeatedly", async () => {
    mocks.page.mockResolvedValue({ models: [], total: 100 });
    const { result } = catalog();
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.hasMore).toBe(false));
    act(() => result.current.loadMore());
    expect(mocks.page).toHaveBeenCalledTimes(1);
  });
  it("keeps loaded products after a failure and retries only when asked", async () => {
    mocks.page.mockRejectedValueOnce(new Error("Offline"));
    const { result } = catalog();
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.error).toBe(true));
    expect(result.current.models.map(model => model.id)).toEqual(["1"]);
    expect(mocks.page).toHaveBeenCalledTimes(1);
    mocks.page.mockResolvedValue({ models: [model("2"), model("3")], total: 3 });
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.models).toHaveLength(3));
    expect(result.current.error).toBe(false);
  });
});
