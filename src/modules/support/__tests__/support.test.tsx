import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { commerceSettings } from "@/core/commerce/__tests__/sales-fixture";
const mocks = vi.hoisted(() => ({ settings: vi.fn() }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key }));
vi.mock("@/core/commerce/settings", () => ({ getSettings: mocks.settings }));
vi.mock("@/components/store-shell", () => ({ StoreShell: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));
import { Support } from "@/modules/support/support";
afterEach(cleanup);
describe("Published business policies", () => {
  it("shows actual configured contact and policy text", async () => { mocks.settings.mockResolvedValue({ business: { email: "studio@example.com", address: "Actual pickup address" }, commerce: commerceSettings }); render(await Support()); expect(screen.getByRole("link", { name: "studio@example.com" }).getAttribute("href")).toBe("mailto:studio@example.com"); expect(screen.getByText(commerceSettings.returnsPolicy)).toBeTruthy(); });
  it("does not fabricate policies when the studio has not configured them", async () => { mocks.settings.mockRejectedValue(new Error("SETUP_REQUIRED")); render(await Support()); expect(screen.getByText("policiesPending")).toBeTruthy(); expect(screen.queryByRole("link")).toBeNull(); });
});
