"use client";
import { ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/core/i18n/routing";
import { useCartStore } from "@/core/commerce/cart-store";
import { useCartReady } from "@/core/hooks/use-cart-ready";
export function CartLink() {
    const t = useTranslations("Store"), ready = useCartReady(), items = useCartStore(s => s.items);
    const count = ready ? items.reduce((s, i) => s + i.quantity, 0) : 0;
    return <Link href="/cart" className="flex h-11 items-center gap-2 rounded-md border border-border px-3 text-sm" aria-label={t("cartCount", { count })}>
    <ShoppingBag className="size-4"/>
    <span className="hidden sm:inline">{t("cart")}</span>
    <span className="font-mono text-xs">{count}</span>
    </Link>;
}
