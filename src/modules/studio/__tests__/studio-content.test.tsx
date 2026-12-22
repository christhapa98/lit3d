import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import type { Order } from "@/core/commerce/types";
const api = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn(), patch: vi.fn(), post: vi.fn() }));
vi.mock("@/core/network", async importOriginal => ({ ...await importOriginal<typeof import("@/core/network")>(), apiClient: api }));
import { StudioContent } from "@/modules/studio/components/studio-content";
import { useStudioStore } from "@/modules/studio/store/studio-slice";
function order(id: string, name: string, status: string) {
  return { id, invoice_number: `LIT-${id}`, created_at: "2026-06-01T00:00:00Z", status, payment_status: "unpaid", total_minor: 10000, customer: { name, email: `${id}@example.com`, phone: "9812345678" }, items: [], revision: 2 } as unknown as Order;
}
function setup() {
  render(<QueryClientProvider client={new QueryClient()}><NextIntlClientProvider locale="en" timeZone="UTC" messages={messages}><StudioContent /></NextIntlClientProvider></QueryClientProvider>);
}
beforeEach(() => {
  vi.resetAllMocks();
  useStudioStore.setState(useStudioStore.getInitialState(), true);
  api.get.mockResolvedValue({ data: { settings: null, orders: [order("1", "Asha", "received"), order("2", "Bikash", "printing")], total: 2, page: 1 } });
});
afterEach(cleanup);
describe("Studio dashboard", () => {
  it("opens an order needing attention with its details expanded", async () => {
    setup();
    fireEvent.click(await screen.findByRole("button", { name: /Asha.*New order to review/ }));
    expect(screen.getByRole("heading", { name: "Orders" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Asha/, expanded: true })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Bikash/, expanded: false })).toBeTruthy();
  });
  it("opens the matching stage from a metric", async () => {
    setup();
    fireEvent.click(await screen.findByRole("button", { name: /Confirmed through quality check/ }));
    expect(screen.getByRole("button", { name: /Bikash/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Asha/ })).toBeNull();
  });
  it("saves the chosen status with the order revision", async () => {
    api.patch.mockResolvedValue({ data: { saved: true } });
    setup();
    fireEvent.click(await screen.findByRole("button", { name: /Asha.*New order to review/ }));
    fireEvent.change(screen.getByRole("combobox", { name: messages.Store.status }), { target: { value: "confirmed" } });
    fireEvent.click(screen.getByRole("button", { name: messages.Store.saveStatus }));
    await waitFor(() => expect(api.patch).toHaveBeenCalled());
    expect(api.patch.mock.calls[0][1]).toMatchObject({ id: "1", status: "confirmed", payment_status: "unpaid", revision: 2 });
  });
  it("shows an error instead of the dashboard when loading fails", async () => {
    api.get.mockRejectedValue(new Error("offline"));
    setup();
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByText(messages.Admin.attention)).toBeNull();
  });
});
