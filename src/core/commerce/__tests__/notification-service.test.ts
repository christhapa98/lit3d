import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ admin: vi.fn(), db: vi.fn(), post: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/commerce/admin-service", () => ({ requireAdmin: mocks.admin }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: mocks.db }));
vi.mock("@/core/network", () => ({ apiClient: { post: mocks.post } }));
import { dispatchNotifications, dispatchScheduledNotifications, notificationSnapshot, retryNotification } from "@/core/commerce/notification-service";
beforeEach(() => { vi.resetAllMocks(); vi.stubEnv("ORDER_NOTIFICATION_WEBHOOK_URL", ""); vi.stubEnv("ORDER_NOTIFICATION_WEBHOOK_SECRET", ""); });
describe("Notification delivery", () => {
  it("requires verified administrator access", async () => { mocks.admin.mockRejectedValue(new Error("ADMIN_REQUIRED")); await expect(notificationSnapshot()).rejects.toThrow("ADMIN_REQUIRED"); expect(mocks.db).not.toHaveBeenCalled(); });
  it("never sends when the integration is absent or uses an unsafe URL", async () => { await expect(dispatchNotifications()).rejects.toThrow("NOTIFICATIONS_NOT_CONFIGURED"); vi.stubEnv("ORDER_NOTIFICATION_WEBHOOK_URL", "http://example.com"); vi.stubEnv("ORDER_NOTIFICATION_WEBHOOK_SECRET", "test"); await expect(dispatchNotifications()).rejects.toThrow("NOTIFICATIONS_NOT_CONFIGURED"); expect(mocks.post).not.toHaveBeenCalled(); });
  it("claims a queued event and sends an idempotency key before recording delivery", async () => {
    vi.stubEnv("ORDER_NOTIFICATION_WEBHOOK_URL", "https://example.com/notify"); vi.stubEnv("ORDER_NOTIFICATION_WEBHOOK_SECRET", "test");
    const query = { update: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), lt: vi.fn().mockReturnThis(), in: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(), limit: vi.fn().mockResolvedValue({ data: [{ id: "event", attempts: 0, payload: { email: "buyer@example.com" } }] }), maybeSingle: vi.fn().mockResolvedValue({ data: { id: "event" } }) }; mocks.db.mockReturnValue({ from: () => query }); mocks.post.mockResolvedValue({ data: {} });
    expect(await dispatchNotifications()).toEqual({ sent: 1, failed: 0 }); expect(mocks.post).toHaveBeenCalledWith("https://example.com/notify", { eventId: "event", email: "buyer@example.com" }, expect.objectContaining({ retries: 0, headers: { Authorization: "Bearer test", "Idempotency-Key": "event" } })); expect(query.update).toHaveBeenCalledWith(expect.objectContaining({ state: "sent" }));
  });
});

describe("Scheduled notification access", () => {
  it("rejects missing, short and incorrect scheduler credentials before database access", async () => {
    vi.stubEnv("ORDER_NOTIFICATION_CRON_SECRET", "");
    await expect(dispatchScheduledNotifications(new Request("https://example.com"))).rejects.toThrow("SETUP_REQUIRED");
    vi.stubEnv("ORDER_NOTIFICATION_CRON_SECRET", "a".repeat(32));
    await expect(dispatchScheduledNotifications(new Request("https://example.com"))).rejects.toThrow("UNAUTHORIZED");
    await expect(dispatchScheduledNotifications(new Request("https://example.com", { headers: { authorization: `Bearer ${"b".repeat(32)}` } }))).rejects.toThrow("UNAUTHORIZED");
    expect(mocks.db).not.toHaveBeenCalled();
  });
  it("accepts the scheduler independently of administrator login and still requires a delivery adapter", async () => {
    vi.stubEnv("ORDER_NOTIFICATION_CRON_SECRET", "a".repeat(32));
    await expect(dispatchScheduledNotifications(new Request("https://example.com", { headers: { authorization: `Bearer ${"a".repeat(32)}` } }))).rejects.toThrow("NOTIFICATIONS_NOT_CONFIGURED");
    expect(mocks.admin).not.toHaveBeenCalled();
  });
});

describe("Failed notification recovery", () => {
  it("resets only the selected failed event and retains its original idempotency identity", async () => {
    const id = "8cf3773e-6532-497b-a3fd-a59e08ee98d2";
    const query = { update: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: { id }, error: null }) };
    mocks.db.mockReturnValue({ from: () => query });
    expect(await retryNotification({ id })).toEqual({ queued: true });
    expect(query.update).toHaveBeenCalledWith({ state: "pending", attempts: 0, locked_at: null });
    expect(query.eq).toHaveBeenCalledWith("state", "failed");
    expect(query.eq).toHaveBeenCalledWith("id", id);
    expect(mocks.post).not.toHaveBeenCalled();
  });
  it("denies customers and refuses to requeue a sent or nonexistent event", async () => {
    mocks.admin.mockRejectedValueOnce(new Error("ADMIN_REQUIRED"));
    await expect(retryNotification({ id: "8cf3773e-6532-497b-a3fd-a59e08ee98d2" })).rejects.toThrow("ADMIN_REQUIRED");
    expect(mocks.db).not.toHaveBeenCalled();
    const query = { update: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(), maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }) };
    mocks.db.mockReturnValue({ from: () => query });
    await expect(retryNotification({ id: "8cf3773e-6532-497b-a3fd-a59e08ee98d2" })).rejects.toThrow("NOT_FOUND");
  });
});
