import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ db: vi.fn(), settings: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: mocks.db }));
vi.mock("@/core/commerce/settings", () => ({ getSettings: mocks.settings }));
import { commerceHealth } from "@/core/commerce/health-service";
const request = () => new Request("https://store.test", { headers: { authorization: `Bearer ${"a".repeat(32)}` } });
beforeEach(() => {
  vi.resetAllMocks(); vi.stubEnv("ORDER_NOTIFICATION_CRON_SECRET", "a".repeat(32)); vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "configured"); vi.stubEnv("CLERK_SECRET_KEY", "configured");
  const query = { select: vi.fn().mockReturnThis(), limit: vi.fn().mockResolvedValue({ error: null }) };
  mocks.db.mockReturnValue({ from: () => query }); mocks.settings.mockResolvedValue({ commerce: { enabled: true } });
});
describe("Commerce monitoring", () => {
  it("requires scheduler authentication before checking private services", async () => {
    await expect(commerceHealth(new Request("https://store.test"))).rejects.toThrow("UNAUTHORIZED"); expect(mocks.db).not.toHaveBeenCalled();
  });
  it("reports readiness with booleans and never includes business or customer data", async () => {
    expect(await commerceHealth(request())).toEqual({ ready: true, checks: { authentication: true, database: true, quotas: true, sales: true } });
  });
  it("reports disabled sales and unavailable database without exposing connection errors", async () => {
    mocks.settings.mockResolvedValue(null); expect((await commerceHealth(request())).ready).toBe(false);
    mocks.db.mockImplementation(() => { throw new Error("private connection details"); });
    expect(await commerceHealth(request())).toMatchObject({ ready: false, checks: { database: false, quotas: false, sales: false } });
  });
});
