"use client";
import { useCartQuote } from "@/core/hooks/use-cart-quote";
import { useCartStore } from "@/core/commerce/cart-store";
import { CartItemRow } from "@/modules/cart/components/cart-item-row";
export function CartItems() {
    const quote = useCartQuote(), items = useCartStore(s => s.items);
    return <ul className="divide-y divide-border">{items.map(item => {
        const line = quote.data?.items.find(entry => entry.key === item.key);
        return <CartItemRow key={item.key} item={item} totalMinor={line?.totalMinor} unitMinor={line?.unitMinor} updating={quote.isUpdating} />;
    })}</ul>;
}
