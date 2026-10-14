import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ auth: vi.fn(), rpc: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: () => ({ rpc: mocks.rpc }) }));
import { guardCommerceRequest } from "@/core/commerce/request-guards";
beforeEach(() => { vi.resetAllMocks(); vi.stubEnv("COMMERCE_RATE_LIMIT_MODE", "database"); vi.stubEnv("TRUSTED_CLIENT_IP_HEADER", ""); vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", ""); mocks.rpc.mockResolvedValue({ data: true, error: null }); });
afterEach(() => vi.unstubAllEnvs());
describe("Shared production quotas", () => {
  it("ignores spoofed client IPs unless the ingress header is explicitly trusted", async () => {
    await guardCommerceRequest(new Request("https://store.test", { headers: { "x-forwarded-for": "192.0.2.1" } }), "orders");
    const first = mocks.rpc.mock.calls[0][1].bucket;
    await guardCommerceRequest(new Request("https://store.test", { headers: { "x-forwarded-for": "192.0.2.2" } }), "orders");
    expect(mocks.rpc.mock.calls[1][1].bucket).toBe(first);
    vi.stubEnv("TRUSTED_CLIENT_IP_HEADER", "x-forwarded-for");
    await guardCommerceRequest(new Request("https://store.test", { headers: { "x-forwarded-for": "192.0.2.2" } }), "orders");
    expect(mocks.rpc.mock.calls[2][1].bucket).not.toBe(first);
  });
  it("uses a hashed verified user identity and separates scopes", async () => {
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "configured"); vi.stubEnv("CLERK_SECRET_KEY", "configured"); mocks.auth.mockResolvedValue({ userId: "customer-private" });
    await guardCommerceRequest(new Request("https://store.test"), "orders", 10);
    expect(mocks.rpc).toHaveBeenCalledWith("consume_commerce_quota", { bucket: expect.stringMatching(/^[a-f0-9]{64}$/), quota: 10 });
    const first = mocks.rpc.mock.calls[0][1].bucket;
    await guardCommerceRequest(new Request("https://store.test"), "quote", 30);
    expect(mocks.rpc.mock.calls[1][1].bucket).not.toBe(first);
  });
  it("rejects exceeded quotas and fails closed on database errors", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: false });
    await expect(guardCommerceRequest(new Request("https://store.test"), "orders")).rejects.toThrow("RATE_LIMITED");
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { message: "private" } });
    await expect(guardCommerceRequest(new Request("https://store.test"), "orders")).rejects.toThrow("DATABASE_ERROR");
  });
});
