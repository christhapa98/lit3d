"use client";
import { useTranslations } from "next-intl";
import { useCartReady } from "@/core/hooks/use-cart-ready";
import { useCartStore } from "@/core/commerce/cart-store";
import { CheckoutForm } from "@/modules/checkout/components/checkout-form";
import { useCheckout } from "@/modules/checkout/hooks/use-checkout";
import { Link } from "@/core/i18n/routing";
export function CheckoutContent() {
    const t = useTranslations("Store"), text = useTranslations("Checkout"), ready = useCartReady(), items = useCartStore(s => s.items), checkout = useCheckout();
    if (!ready)
        return <p className="mt-8">{t("loading")}</p>;
    // The cart is cleared before the order page opens; do not call it empty meanwhile.
    if (!items.length && checkout.placed)
        return <p role="status" className="mt-8">{text("orderPlaced")}</p>;
    if (!items.length)
        return <p className="mt-8">{t("emptyCart")} <Link href="/shop" className="underline">{t("exploreModels")}</Link>
        </p>;
    return <div className="mt-10">
    <CheckoutForm checkout={checkout} />
    </div>;
}
