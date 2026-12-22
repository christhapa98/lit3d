import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
const mocks = vi.hoisted(() => ({ auth: vi.fn() }));
vi.mock("@/components/purchase-steps", () => ({ PurchaseSteps: () => null }));
vi.mock("@/core/auth", () => ({ auth: mocks.auth }));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key }));
vi.mock("@/components/store-shell", () => ({ StoreShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/modules/checkout/components/checkout-content", () => ({ CheckoutContent: () => <p>Purchase form</p> }));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/modules/checkout/components/checkout-preview", () => ({ CheckoutPreview: () => <p>Order preview</p> }));
vi.mock("@/core/i18n/routing", () => ({ Link: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a> }));
import { Checkout } from "@/modules/checkout/checkout";
beforeEach(() => vi.resetAllMocks());
describe("Checkout access", () => {
  it("directs anonymous customers to sign in before showing the purchase form", async () => {
    mocks.auth.mockResolvedValue(null); render(await Checkout());
    expect(screen.getByRole("link", { name: "signIn" }).getAttribute("href")).toBe("/login?redirect_url=/checkout");
    expect(screen.getByRole("link", { name: "createAccount" }).getAttribute("href")).toBe("/register?redirect_url=/checkout");
    expect(screen.getByText("Order preview")).toBeTruthy();
    expect(screen.queryByText("Purchase form")).toBeNull();
  });
  it("shows checkout to an authenticated customer", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "customer" } }); render(await Checkout());
    expect(screen.getByText("Purchase form")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "signIn" })).toBeNull();
    expect(screen.getByText("checkoutSignedInText")).toBeTruthy();
  });
});
