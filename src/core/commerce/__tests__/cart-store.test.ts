import { beforeEach, describe, it, expect } from "vitest";
import { useCartStore } from "@/core/commerce/cart-store";
const item = { modelId: "12", profileId: "31", title: "Model", profileTitle: "PLA", image: null, quantity: 1 };
beforeEach(() => useCartStore.getState().clear());
describe("Cart", () => {
    it("merges the same model/profile but keeps other profiles separate", () => { const s = useCartStore.getState(); s.add(item); s.add(item); s.add({ ...item, profileId: "32" }); expect(useCartStore.getState().items.map(i => i.quantity)).toEqual([2, 1]); });
    it("caps quantities and ignores invalid edits", () => { const s = useCartStore.getState(); s.add({ ...item, quantity: 20 }); s.add(item); s.quantity("12:31", 0); expect(useCartStore.getState().items[0].quantity).toBe(20); s.quantity("12:31", 4); expect(useCartStore.getState().items[0].quantity).toBe(4); });
    it("removes a print configuration", () => { const s = useCartStore.getState(); s.add(item); s.remove("12:31"); expect(useCartStore.getState().items).toEqual([]); });
});
