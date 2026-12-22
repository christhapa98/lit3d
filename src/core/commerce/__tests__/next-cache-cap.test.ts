import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { ROUTE_CACHE_DIRECTORY } from "next/dist/server/lib/route-cache-key";
const mocks = vi.hoisted(() => ({ cap: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/lib/disk-cap", () => ({ capDirectory: mocks.cap }));
import { getModel } from "@/core/commerce/makerworld";
import { apiClient } from "@/core/network";
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); mocks.cap.mockClear(); });

it("caps the folders Next.js writes to at runtime, even for unknown models", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.spyOn(apiClient, "get").mockRejectedValue(new Error("Not found"));
  await expect(getModel("999999999999")).rejects.toThrow("SOURCE_UNAVAILABLE");
  // Fails if a Next.js upgrade moves the folder, which would silently disable the cap.
  expect(mocks.cap.mock.calls.map(call => path.relative(process.cwd(), call[0]))).toEqual([
    path.join(".next", "cache", "fetch-cache"), path.join(".next", "server", ROUTE_CACHE_DIRECTORY),
  ]);
});
it("leaves development caches alone", async () => {
  vi.spyOn(apiClient, "get").mockRejectedValue(new Error("Not found"));
  await expect(getModel("1")).rejects.toThrow("SOURCE_UNAVAILABLE");
  expect(mocks.cap).not.toHaveBeenCalled();
});
