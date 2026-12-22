"use client";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useCartStore } from "@/core/commerce/cart-store";
import type { CartItem } from "@/core/commerce/types";
/** Removes a line immediately and offers to put it back. */
export function useRemoveItem() {
    const t = useTranslations("CustomerFlow"), remove = useCartStore(s => s.remove), add = useCartStore(s => s.add);
    return (item: CartItem) => {
        remove(item.key);
        toast(t("itemRemoved", { name: item.title }), { action: { label: t("undo"), onClick: () => add(item) } });
    };
}
