"use client";
import { useTranslations } from "next-intl";
import { useCartReady } from "@/core/hooks/use-cart-ready";
import { useCartStore } from "@/core/commerce/cart-store";
import { CheckoutForm } from "@/modules/checkout/components/checkout-form";
import { Link } from "@/core/i18n/routing";
export function CheckoutContent() {
    const t = useTranslations("Store"), ready = useCartReady(), items = useCartStore(s => s.items);
    if (!ready)
        return <p className="mt-8">{t("loading")}</p>;
    if (!items.length)
        return <p className="mt-8">{t("emptyCart")} <Link href="/shop" className="underline">{t("exploreModels")}</Link>
        </p>;
    return <div className="mt-10">
    <CheckoutForm />
    </div>;
}
