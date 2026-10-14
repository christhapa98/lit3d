import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
const mocks = vi.hoisted(() => ({ auth: vi.fn() }));
vi.mock("@/core/auth", () => ({ auth: mocks.auth }));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key }));
vi.mock("@/components/store-shell", () => ({ StoreShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/core/i18n/routing", () => ({ Link: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }));
vi.mock("@/modules/account/components/account-content", () => ({ AccountContent: () => <p>Account details</p> }));
import { Account } from "@/modules/account/account";
beforeEach(() => { cleanup(); vi.resetAllMocks(); });
describe("Customer account", () => {
  it("requires a signed-in account", async () => {
    mocks.auth.mockResolvedValue(null); render(await Account());
    expect(screen.getByRole("link", { name: "signInAccount" }).getAttribute("href")).toBe("/login");
    expect(screen.queryByText("Account details")).toBeNull();
  });
  it("shows account management for a signed-in customer", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "customer" } }); render(await Account());
    expect(screen.getByText("Account details")).toBeTruthy();
  });
});
