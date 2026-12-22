import { afterEach, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ connection: vi.fn(), clerk: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ connection: mocks.connection }));
vi.mock("@clerk/nextjs/server", () => ({ auth: mocks.clerk }));
import { auth } from "@/core/auth";
beforeEach(() => { vi.resetAllMocks(); vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "configured"); vi.stubEnv("CLERK_SECRET_KEY", "configured"); });
afterEach(() => vi.unstubAllEnvs());

it("waits for a real request even when the build has no Clerk secret", async () => {
  vi.stubEnv("CLERK_SECRET_KEY", "");
  expect(await auth()).toBeNull();
  expect(mocks.connection).toHaveBeenCalledOnce();
});
it("returns the signed-in user, or null when signed out", async () => {
  mocks.clerk.mockResolvedValueOnce({ userId: "user_1" }).mockResolvedValueOnce({ userId: null });
  expect(await auth()).toEqual({ user: { id: "user_1" } });
  expect(await auth()).toBeNull();
});
