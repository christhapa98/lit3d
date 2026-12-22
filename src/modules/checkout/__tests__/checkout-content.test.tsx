import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../../messages/en.json";
import { useCartStore } from "@/core/commerce/cart-store";
const mocks = vi.hoisted(() => ({ post: vi.fn(), push: vi.fn(), refetch: vi.fn(), quote: {} as Record<string, unknown> }));
vi.mock("@/core/network", () => ({ HttpError: class extends Error {}, apiClient: { post: mocks.post } }));
vi.mock("@clerk/nextjs", () => ({ useUser: () => ({ user: null, isLoaded: true }) }));
vi.mock("@/core/hooks/use-previous-customer-details", () => ({ usePreviousCustomerDetails: () => ({ data: [] }) }));
vi.mock("@/core/hooks/use-cart-quote", () => ({ useCartQuote: () => mocks.quote }));
vi.mock("@/core/i18n/routing", () => ({ useRouter: () => ({ push: mocks.push }), Link: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a> }));
import { CheckoutContent } from "@/modules/checkout/components/checkout-content";
const data = { items: [], totalMinor: 65000, leadDays: 2, currency: "NPR", commerceEnabled: true, policyHash: "a", fulfillment: { city: "Patan", instructions: "", contact: "", paymentMethod: "cash_delivery", paymentInstructions: "", deliveryCoverage: "nepal" } };
function show() {
  render(<QueryClientProvider client={new QueryClient()}><NextIntlClientProvider locale="en" messages={messages}><CheckoutContent /></NextIntlClientProvider></QueryClientProvider>);
}
function fill() {
  for (const [label, value] of [["Full name", "Buyer"], ["Email address", "buyer@example.com"], ["Phone number", "9800000000"], ["Street address", "12 Main Street"], ["District", "Lalitpur"], ["Delivery city", "Patan"]])
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
const placeButton = () => screen.getByRole("button", { name: /^Place order/ }) as HTMLButtonElement;
beforeEach(() => {
  cleanup(); vi.resetAllMocks();
  mocks.quote = { data, error: null, isPending: false, isFetching: false, isUpdating: false, refetch: mocks.refetch };
  useCartStore.getState().clear();
  useCartStore.getState().add({ modelId: "12", profileId: "31", title: "Tray", profileTitle: "PLA", image: null, quantity: 1 });
});
describe("Checkout form", () => {
  it("shows the total on the button and explains every missing field on submit", async () => {
    show();
    expect(placeButton().textContent).toContain("650");
    fireEvent.click(placeButton());
    expect(await screen.findByText(messages.Checkout.invalid_name)).toBeTruthy();
    expect(screen.getByText(messages.Checkout.invalid_street)).toBeTruthy();
    expect(screen.getByText(messages.Checkout.invalid_district)).toBeTruthy();
    expect(screen.getByText(messages.Commerce.acceptPoliciesToOrder)).toBeTruthy();
    expect(screen.getByLabelText("Full name").getAttribute("aria-describedby")).toBe("name-error");
    expect(mocks.post).not.toHaveBeenCalled();
  });
  it("does not order without accepted policies, then orders and opens the invoice", async () => {
    mocks.post.mockResolvedValue({ data: { id: "new-order" } });
    show(); fill();
    fireEvent.click(placeButton());
    expect(await screen.findByText(messages.Commerce.acceptPoliciesToOrder)).toBeTruthy();
    expect(mocks.post).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("checkbox", { name: /I accept/ }));
    fireEvent.click(placeButton());
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/orders/new-order"));
    expect(screen.getByRole("status").textContent).toBe(messages.Checkout.orderPlaced);
  });
  it("blocks ordering with a reason while sales are paused", () => {
    mocks.quote = { ...mocks.quote, data: { ...data, commerceEnabled: false } };
    show();
    expect(placeButton().disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toBe(messages.Commerce.salesPausedCheckout);
  });
  it("holds the order while the total is being recalculated", () => {
    mocks.quote = { ...mocks.quote, isUpdating: true };
    show();
    expect((screen.getByRole("button", { name: messages.Checkout.updatingTotal }) as HTMLButtonElement).disabled).toBe(true);
  });
});
