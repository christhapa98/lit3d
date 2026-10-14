import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { salesOffer } from "@/core/commerce/__tests__/sales-fixture";
import { useCartStore } from "@/core/commerce/cart-store";
import { useProductPurchase } from "@/modules/products/hooks/use-product-purchase";
vi.mock("@/core/i18n/routing", () => ({ useRouter: () => ({ push: vi.fn() }) }));
afterEach(() => { cleanup(); useCartStore.getState().clear(); });
describe("Studio product purchasing", () => {
  it("adds the selected SKU/color and keeps different colors as distinct configurations", () => { const { result } = renderHook(() => useProductPurchase(salesOffer, null)); act(() => result.current.purchase()); act(() => result.current.setColor("White")); act(() => result.current.purchase()); expect(useCartStore.getState().items.map(item => item.color)).toEqual(["Black", "White"]); expect(useCartStore.getState().items[0].sku).toBe("tray-small"); });
  it("refuses colors not offered by the studio", () => { const { result } = renderHook(() => useProductPurchase(salesOffer, null)); act(() => result.current.setColor("Red")); act(() => result.current.purchase()); expect(useCartStore.getState().items).toEqual([]); });
});
