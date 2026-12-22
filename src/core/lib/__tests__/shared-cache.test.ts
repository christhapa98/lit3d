import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ cache: vi.fn(), revalidate: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: mocks.cache, revalidateTag: mocks.revalidate }));
import { expireTag, sharedCache } from "@/core/lib/shared-cache";

beforeEach(() => vi.resetAllMocks());

describe("sharedCache", () => {
  it("caches through the Next data cache with per-call keys and tags", async () => {
    mocks.cache.mockImplementation(fn => fn);
    const load = vi.fn(async (id: string) => `model ${id}`);
    const get = sharedCache(load, ["model-v1"], { revalidate: 60, tags: id => [`model:${id}`] });
    expect(await get("12")).toBe("model 12");
    expect(mocks.cache).toHaveBeenCalledWith(load, ["model-v1", "12"], { revalidate: 60, tags: ["model:12"] });
  });
  it("calls the loader directly outside a Next.js request", async () => {
    mocks.cache.mockImplementation(() => async () => { throw new Error("Invariant: incrementalCache missing in unstable_cache"); });
    const get = sharedCache(async () => "direct", ["k"], { revalidate: 60, tags: () => [] });
    expect(await get()).toBe("direct");
  });
  it("passes loader errors through instead of caching them", async () => {
    mocks.cache.mockImplementation(fn => fn);
    const get = sharedCache(async () => { throw new Error("SOURCE_UNAVAILABLE"); }, ["k"], { revalidate: 60, tags: () => [] });
    await expect(get()).rejects.toThrow("SOURCE_UNAVAILABLE");
  });
});

describe("expireTag", () => {
  it("expires the tag immediately", () => {
    expireTag("store-settings");
    expect(mocks.revalidate).toHaveBeenCalledWith("store-settings", { expire: 0 });
  });
  it("ignores calls made outside a Next.js request", () => {
    mocks.revalidate.mockImplementation(() => { throw new Error("Invariant: static generation store missing in revalidateTag store-settings"); });
    expect(() => expireTag("store-settings")).not.toThrow();
  });
});
