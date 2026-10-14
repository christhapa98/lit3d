import { beforeEach, describe, it, expect, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCartStore } from "@/core/commerce/cart-store";
const mocks = vi.hoisted(() => ({ post: vi.fn(), push: vi.fn(), refetch: vi.fn() }));
vi.mock("@/core/network", () => ({ apiClient: { post: mocks.post } }));
vi.mock("@/core/i18n/routing", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/core/hooks/use-cart-quote", () => ({ useCartQuote: () => ({ data: { totalMinor: 65000, commerceEnabled: true }, refetch: mocks.refetch }) }));
import { useCheckout } from "@/modules/checkout/hooks/use-checkout";
function wrapper({ children }: {
    children: React.ReactNode;
}) { return <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>{children}</QueryClientProvider>; }
beforeEach(() => { vi.resetAllMocks(); useCartStore.getState().clear(); useCartStore.getState().add({ modelId: "12", profileId: "31", title: "Untrusted label", profileTitle: "PLA", image: null, quantity: 2 }); });
describe("Checkout", () => {
    it("submits identifiers, quantity, reviewed total and one stable retry ID", async () => { mocks.post.mockResolvedValue({ data: { id: "new-order" } }); const { result } = renderHook(() => useCheckout(), { wrapper }); act(() => { result.current.setAcceptedPolicies(true); result.current.form.setValue("name", "Buyer"); result.current.form.setValue("email", "buyer@example.com"); result.current.form.setValue("phone", "9800000000"); }); await act(async () => result.current.submit()); await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/orders/new-order")); expect(mocks.post.mock.calls[0][1]).toMatchObject({ items: [{ modelId: "12", profileId: "31", quantity: 2 }], expectedTotalMinor: 65000 }); expect(mocks.post.mock.calls[0][1].requestId).toMatch(/^[0-9a-f-]{36}$/); expect(mocks.post.mock.calls[0][1].items[0].title).toBeUndefined(); expect(useCartStore.getState().items).toEqual([]); });
    it("keeps the cart and requests a new quote after a failed submission", async () => { mocks.post.mockRejectedValue(new Error("unavailable")); const { result } = renderHook(() => useCheckout(), { wrapper }); act(() => { result.current.setAcceptedPolicies(true); result.current.form.setValue("name", "Buyer"); result.current.form.setValue("email", "buyer@example.com"); result.current.form.setValue("phone", "9800000000"); }); await act(async () => result.current.submit()); await waitFor(() => expect(mocks.refetch).toHaveBeenCalled()); expect(useCartStore.getState().items).toHaveLength(1); expect(mocks.push).not.toHaveBeenCalled(); });
});
