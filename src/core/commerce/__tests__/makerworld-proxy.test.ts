import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllEnvs());
const source = "https://makerworld.bblmw.com/a/b.png?x=1";

it("defaults to the proxy on this machine", async () => {
  vi.stubEnv("MAKERWORLD_PROXY_URL", "");
  const { viaProxy } = await import("@/core/commerce/makerworld-proxy");
  expect(viaProxy(source)).toEqual({ url: "http://127.0.0.1:4000/a/b.png?x=1", headers: { "X-Upstream-Host": "makerworld.bblmw.com" } });
});
it("uses the configured proxy, ignoring a trailing slash", async () => {
  vi.stubEnv("MAKERWORLD_PROXY_URL", "http://makerworld-proxy:4000/");
  const { proxyOrigin, viaProxy } = await import("@/core/commerce/makerworld-proxy");
  expect(proxyOrigin).toBe("http://makerworld-proxy:4000");
  expect(viaProxy(source).url).toBe("http://makerworld-proxy:4000/a/b.png?x=1");
});
