import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => ({ auth: vi.fn() }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: vi.fn() }));
import { rejectCrossOrigin } from "@/core/commerce/request-guards";

// What a route sees behind Nginx: the container's bind address, not the public host.
const behindProxy = (origin?: string) => new Request("http://0.0.0.0:3000/api/orders", { method: "POST", headers: origin ? { origin } : {} });
beforeEach(() => vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://shop.test/"));
afterEach(() => vi.unstubAllEnvs());

it("accepts the public origin behind a reverse proxy", () => {
  expect(rejectCrossOrigin(behindProxy("https://shop.test"))).toBeNull();
});
it.each(["https://evil.test", "http://shop.test", "https://shop.test.evil.test", "null"])("rejects %s", async origin => {
  const response = rejectCrossOrigin(behindProxy(origin));
  expect(response?.status).toBe(403);
  expect(await response?.json()).toEqual({ code: "UNAUTHORIZED" });
});
it("accepts non-browser requests without an Origin header", () => {
  expect(rejectCrossOrigin(behindProxy())).toBeNull();
});
it.each(["", "not a url"])("falls back to the request origin when the app URL is %j", url => {
  vi.stubEnv("NEXT_PUBLIC_APP_URL", url);
  expect(rejectCrossOrigin(behindProxy("http://0.0.0.0:3000"))).toBeNull();
  expect(rejectCrossOrigin(behindProxy("https://evil.test"))?.status).toBe(403);
});
