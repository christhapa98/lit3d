"use client";
import { useState } from "react";
import { useCartStore } from "@/core/commerce/cart-store";
export const MAX_QUANTITY = 20;
/** Lets the field be empty or out of range while typing; only valid quantities reach the cart. */
export function useQuantityInput(itemKey: string, value: number) {
    const setQuantity = useCartStore(s => s.quantity);
    const [draft, setDraft] = useState<string | null>(null);
    function change(text: string) {
        setDraft(text);
        if (text) setQuantity(itemKey, Number(text));
    }
    function commit() {
        if (draft && Number(draft) > MAX_QUANTITY) setQuantity(itemKey, MAX_QUANTITY);
        setDraft(null);
    }
    function step(delta: number) {
        setDraft(null);
        setQuantity(itemKey, value + delta);
    }
    return { text: draft ?? String(value), change, commit, step };
}
