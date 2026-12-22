import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useProductionFilter } from "@/modules/studio/hooks/use-production-filter";
import { useStudioStore } from "@/modules/studio/store/studio-slice";
import type { Order } from "@/core/commerce/types";
afterEach(() => { cleanup(); useStudioStore.setState(useStudioStore.getInitialState(), true); });
describe("Production queue", () => {
  it("filters by SKU", () => { const orders = [{ invoice_number: "LIT-1", customer: { name: "Buyer", email: "buyer@example.com" }, items: [{ title: "Tray", sku: "tray-small" }], status: "queued", payment_status: "unpaid", total_minor: 10000 }, { invoice_number: "LIT-2", customer: { name: "Second", email: "second@example.com" }, items: [{ title: "Vase", sku: "vase" }], status: "completed", payment_status: "paid", total_minor: 20000 }] as Order[]; const { result } = renderHook(() => useProductionFilter(orders)); act(() => result.current.setQuery("tray-small")); expect(result.current.filtered.map(order => order.invoice_number)).toEqual(["LIT-1"]); });
  it("finds delivery orders by destination or contact phone", () => {
    const orders = [{ invoice_number: "LIT-1", customer: { name: "Buyer", email: "buyer@example.com", phone: "9812345678", deliveryAddress: { street: "12 Main Street", city: "Patan" } }, items: [], status: "dispatched", payment_status: "unpaid", total_minor: 10000 }] as unknown as Order[];
    const { result } = renderHook(() => useProductionFilter(orders));
    for (const query of ["patan", "main street", "9812345678"]) {
      act(() => result.current.setQuery(query));
      expect(result.current.filtered).toHaveLength(1);
    }
    act(() => result.current.setQuery("Pokhara"));
    expect(result.current.filtered).toHaveLength(0);
  });
  it("combines the stage filter with search and counts each stage", () => {
    const base = { customer: { name: "Buyer", email: "buyer@example.com" }, items: [], payment_status: "unpaid", total_minor: 1 };
    const orders = [{ ...base, invoice_number: "LIT-1", status: "received" }, { ...base, invoice_number: "LIT-2", status: "printing" }, { ...base, invoice_number: "LIT-3", status: "queued" }] as unknown as Order[];
    const { result } = renderHook(() => useProductionFilter(orders));
    act(() => result.current.setStage("production"));
    expect(result.current.filtered.map(order => order.invoice_number)).toEqual(["LIT-2", "LIT-3"]);
    act(() => result.current.setQuery("lit-3"));
    expect(result.current.filtered.map(order => order.invoice_number)).toEqual(["LIT-3"]);
    expect(result.current.stages.find(stage => stage.key === "review")?.count).toBe(0);
  });
});
