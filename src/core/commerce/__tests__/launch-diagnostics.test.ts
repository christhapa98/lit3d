import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ admin: vi.fn(), db: vi.fn(), model: vi.fn(), models: vi.fn(), delivery: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/commerce/admin-service", () => ({ requireAdmin: mocks.admin }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: mocks.db }));
vi.mock("@/core/commerce/makerworld", () => ({ getModel: mocks.model, getModels: mocks.models }));
vi.mock("@/core/commerce/notification-service", () => ({ notificationDeliveryConfigured: mocks.delivery }));
import { launchDiagnostics } from "@/core/commerce/launch-diagnostics";
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000");
  vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "");
  vi.stubEnv("CLERK_SECRET_KEY", "");
  vi.stubEnv("ORDER_NOTIFICATION_CRON_SECRET", "");
  const query = { select: vi.fn().mockReturnThis(), limit: vi.fn().mockResolvedValue({ data: [], error: null }) };
  mocks.db.mockReturnValue({ from: () => query, rpc: vi.fn().mockResolvedValue({ data: { orders: [], total: 0 }, error: null }) });
  mocks.delivery.mockReturnValue(false);
  mocks.model.mockResolvedValue({}); mocks.models.mockResolvedValue({ models: [{ id: "12" }] });
});
describe("Admin launch diagnostics", () => {
  it("requires administrator access before inspecting infrastructure", async () => {
    mocks.admin.mockRejectedValue(new Error("ADMIN_REQUIRED"));
    await expect(launchDiagnostics()).rejects.toThrow("ADMIN_REQUIRED");
    expect(mocks.db).not.toHaveBeenCalled();
  });
  it("distinguishes missing deployment integrations from accessible source data", async () => {
    expect(await launchDiagnostics()).toMatchObject({ authentication: false, notificationAdapter: false, schedulerCredential: false, deploymentOrigin: false, sourceDetails: true, sourceListings: true });
  });
  it("reports source outages and requires an HTTPS deployment origin", async () => {
    mocks.model.mockRejectedValue(new Error("SOURCE_UNAVAILABLE")); mocks.models.mockRejectedValue(new Error("SOURCE_UNAVAILABLE"));
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://store.example.com");
    expect(await launchDiagnostics()).toMatchObject({ sourceDetails: false, sourceListings: false, deploymentOrigin: false });
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://store.example.com");
    vi.stubEnv("ORDER_NOTIFICATION_CRON_SECRET", "a".repeat(32));
    expect(await launchDiagnostics()).toMatchObject({ deploymentOrigin: true, schedulerCredential: true });
  });
});
