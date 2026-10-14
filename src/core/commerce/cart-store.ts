"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/core/commerce/types";
interface CartState {
    items: CartItem[];
    add: (item: Omit<CartItem, "key">) => void;
    remove: (key: string) => void;
    quantity: (key: string, n: number) => void;
    clear: () => void;
}
export const useCartStore = create<CartState>()(persist((set) => ({ items: [], add: item => set(s => { const key = `${item.modelId}:${item.profileId}${item.sku ? `:${item.sku}:${item.color || ""}` : ""}`; const existing = s.items.find(i => i.key === key); return { items: existing ? s.items.map(i => i.key === key ? { ...i, quantity: Math.min(20, i.quantity + item.quantity) } : i) : [...s.items, { ...item, key, quantity: Math.max(1, Math.min(20, item.quantity)) }] }; }), remove: key => set(s => ({ items: s.items.filter(i => i.key !== key) })), quantity: (key, n) => {
        if (Number.isInteger(n) && n >= 1 && n <= 20)
            set(s => ({ items: s.items.map(i => i.key === key ? { ...i, quantity: n } : i) }));
    }, clear: () => set({ items: [] }) }), { name: "lit3d-cart", version: 1, partialize: s => ({ items: s.items }) }));
