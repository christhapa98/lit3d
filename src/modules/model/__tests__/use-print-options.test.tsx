import { beforeEach, describe, it, expect, vi } from "vitest";
import { renderHook, act, cleanup } from "@testing-library/react";
import { usePrintOptions } from "@/modules/model/hooks/use-print-options";
import { useCartStore } from "@/core/commerce/cart-store";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));
const model = { id: "12", title: "Model", slug: "model", image: null, creator: "Creator", downloads: 0, likes: 0, description: "", images: [], tags: [], license: "", sourceUrl: "https://makerworld.com/en/models/12", profiles: [{ id: "31", title: "PLA", seconds: 3600, grams: 100, materials: ["PLA"], printers: [], plates: 1 }] };
const pricing = { materialPerGram: 2, machinePerHour: 50, setup: 10, markupPercent: 25, minimum: 100, leadDays: 3 };
beforeEach(() => { cleanup(); useCartStore.getState().clear(); });

describe("Print configuration", () => {
  it("adds the approved profile and chosen quantity with a valid estimate", () => {
    const { result } = renderHook(() => usePrintOptions(model, pricing, true));
    act(() => result.current.changeQuantity(3));
    act(() => result.current.addToCart());
    expect(result.current.price?.totalMinor).toBe(97500);
    expect(useCartStore.getState().items[0]).toMatchObject({ modelId: "12", profileId: "31", quantity: 3 });
  });
  it("does not add unapproved models even when print data is valid", () => {
    const { result } = renderHook(() => usePrintOptions(model, pricing, false));
    act(() => result.current.addToCart());
    expect(result.current.canAdd).toBe(false);
    expect(useCartStore.getState().items).toEqual([]);
  });
  it("allows adding valid profiles before pricing is configured", () => {
    const { result } = renderHook(() => usePrintOptions(model, undefined));
    act(() => result.current.addToCart());
    expect(useCartStore.getState().items).toHaveLength(1);
  });
  it("does not add profiles with missing source estimates", () => {
    const { result } = renderHook(() => usePrintOptions({ ...model, profiles: [{ ...model.profiles[0], seconds: 0 }] }, pricing, true));
    act(() => result.current.addToCart());
    expect(useCartStore.getState().items).toEqual([]);
  });
  it("ignores invalid quantities", () => {
    const { result } = renderHook(() => usePrintOptions(model, pricing, true));
    for (const value of [0, 21, 1.5, NaN]) act(() => result.current.changeQuantity(value));
    expect(result.current.quantity).toBe(1);
  });
  it("rechecks approval when the component receives updated settings", () => {
    const { result, rerender } = renderHook(({ approved }) => usePrintOptions(model, pricing, approved), { initialProps: { approved: true } });
    rerender({ approved: false });
    act(() => result.current.addToCart());
    expect(useCartStore.getState().items).toEqual([]);
  });
});
