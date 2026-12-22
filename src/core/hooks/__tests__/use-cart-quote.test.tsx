import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCartStore } from "@/core/commerce/cart-store";
const mocks = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/core/network", () => ({ apiClient: { post: mocks.post } }));
import { useCartQuote } from "@/core/hooks/use-cart-quote";
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
function setup() {
  const queries = client();
  return renderHook(({ city }: { city?: string }) => useCartQuote(city), { initialProps: {} as { city?: string }, wrapper: ({ children }) => <QueryClientProvider client={queries}>{children}</QueryClientProvider> });
}
beforeEach(() => {
  mocks.post.mockReset();
  mocks.post.mockImplementation(async (_url: string, body: { items: { quantity: number }[] }) => ({ data: { totalMinor: body.items[0].quantity * 100 } }));
  useCartStore.getState().clear();
  useCartStore.getState().add({ modelId: "12", profileId: "31", title: "Tray", profileTitle: "PLA", image: null, quantity: 1 });
});
describe("Cart quote", () => {
  it("sends one request for a typed city", async () => {
    const { result, rerender } = setup();
    await waitFor(() => expect(result.current.isUpdating).toBe(false));
    for (const city of ["P", "Pa", "Pat", "Patan"]) rerender({ city });
    expect(result.current.isUpdating).toBe(true);
    await waitFor(() => expect(result.current.isUpdating).toBe(false));
    expect(mocks.post).toHaveBeenCalledTimes(2);
    expect(mocks.post.mock.calls[1][1]).toMatchObject({ deliveryCity: "Patan" });
  });
  it("keeps the previous total visible, marked as updating, after a quantity change", async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.data?.totalMinor).toBe(100));
    act(() => useCartStore.getState().quantity("12:31", 3));
    expect(result.current.data?.totalMinor).toBe(100);
    expect(result.current.isUpdating).toBe(true);
    await waitFor(() => expect(result.current.data?.totalMinor).toBe(300));
    expect(result.current.isUpdating).toBe(false);
  });
  it("never quotes an empty cart when an item is restored", async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.isUpdating).toBe(false));
    const [item] = useCartStore.getState().items;
    act(() => useCartStore.getState().remove(item.key));
    await waitFor(() => expect(result.current.isUpdating).toBe(false));
    act(() => useCartStore.getState().add({ ...item, quantity: 2 }));
    await waitFor(() => expect(result.current.data?.totalMinor).toBe(200));
    expect(mocks.post.mock.calls.every(([, body]) => body.items.length > 0)).toBe(true);
  });
});
