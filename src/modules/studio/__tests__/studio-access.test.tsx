import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
const mocks = vi.hoisted(() => ({ admin: vi.fn() }));
vi.mock("@/core/commerce/admin-service", () => ({ requireAdmin: mocks.admin }));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key }));
vi.mock("@/modules/studio/components/studio-header", () => ({ StudioHeader: () => <header>Studio header</header> }));
vi.mock("@/modules/studio/components/studio-content", () => ({ StudioContent: () => <p>Order management</p> }));
import { Studio } from "@/modules/studio/studio";
beforeEach(() => vi.resetAllMocks());
describe("Admin panel access", () => {
  it("does not render management controls for a customer", async () => {
    mocks.admin.mockRejectedValue(new Error("ADMIN_REQUIRED")); render(await Studio());
    expect(screen.getByRole("alert").textContent).toBe("ADMIN_REQUIRED");
    expect(screen.queryByText("Order management")).toBeNull();
  });
  it("renders management controls for a verified administrator", async () => {
    mocks.admin.mockResolvedValue(undefined); render(await Studio());
    expect(screen.getByText("Order management")).toBeTruthy();
  });
});
