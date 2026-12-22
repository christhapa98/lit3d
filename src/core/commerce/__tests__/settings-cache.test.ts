import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ auth: vi.fn(), db: vi.fn(), cache: vi.fn(), revalidate: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.auth }));
vi.mock("@/core/supabase/server", () => ({ adminDatabase: mocks.db }));
vi.mock("next/cache", () => ({ unstable_cache: mocks.cache, revalidateTag: mocks.revalidate }));
import { getSettings, settingsTag } from "@/core/commerce/settings";
import { saveSettings } from "@/core/commerce/admin-service";

const value = { pricing: { materialPerGram: 2, machinePerHour: 50, setup: 10, markupPercent: 25, minimum: 100, leadDays: 3 }, business: { name: "Studio", address: "Pickup", email: "studio@lit3d.np" }, approvedModelIds: ["12"] };

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "configured");
  vi.stubEnv("CLERK_SECRET_KEY", "configured");
  vi.stubEnv("CLERK_ADMIN_USER_IDS", "user_admin");
  mocks.auth.mockResolvedValue({ userId: "user_admin" });
  mocks.cache.mockImplementation(fn => fn);
});

describe("Store settings cache", () => {
  it("reads settings through a tagged cross-request cache", async () => {
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { value }, error: null }) };
    mocks.db.mockReturnValue({ from: () => query });
    expect((await getSettings()).business.name).toBe("Studio");
    expect(mocks.cache.mock.calls[0][2]).toEqual({ revalidate: 300, tags: [settingsTag] });
  });
  it("expires cached settings as soon as the studio saves", async () => {
    const upsert = vi.fn().mockResolvedValue({ error: null });
    mocks.db.mockReturnValue({ from: () => ({ upsert }) });
    await expect(saveSettings(value)).resolves.toEqual({ saved: true });
    expect(mocks.revalidate).toHaveBeenCalledWith(settingsTag, { expire: 0 });
  });
  it("keeps the cache when the save fails", async () => {
    mocks.db.mockReturnValue({ from: () => ({ upsert: vi.fn().mockResolvedValue({ error: { message: "down" } }) }) });
    await expect(saveSettings(value)).rejects.toThrow("DATABASE_ERROR");
    expect(mocks.revalidate).not.toHaveBeenCalled();
  });
});
