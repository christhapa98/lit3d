"use client";
import { useTranslations } from "next-intl";
import { ShoppingBag, ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/core/i18n/routing";
import { useCartStore } from "@/core/commerce/cart-store";
import { useCartQuote } from "@/core/hooks/use-cart-quote";
import { useCartReady } from "@/core/hooks/use-cart-ready";
import { CartItems } from "@/modules/cart/components/cart-items";
import { QuoteSummary } from "@/components/quote-summary";
export function CartContent() {
    const t = useTranslations("Store"), commerce = useTranslations("Commerce"), ready = useCartReady(), items = useCartStore(s => s.items), quote = useCartQuote();
    if (!ready)
        return <p className="mt-8 text-muted-foreground">{t("loading")}</p>;
    if (!items.length)
        return <div className="py-20 text-center">
        <ShoppingBag className="mx-auto size-10 text-muted-foreground" strokeWidth={1}/>
        <h2 className="mt-6 text-xl font-medium">{t("emptyCart")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("emptyCartText")}</p>
        <Button nativeButton={false} render={<Link href="/shop"/>} className="mt-6 h-11 px-5">{t("exploreModels")}<ArrowUpRight />
        </Button>
        </div>;
    return <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
    <CartItems />
    <QuoteSummary quote={quote}>
    {!quote.error && <>
        {quote.data && !quote.data.commerceEnabled && <p role="status" className="mt-6 border-l-2 border-foreground pl-3 text-sm leading-relaxed">{commerce("salesPausedCheckout")}</p>}
        <Button nativeButton={false} render={<Link href="/checkout"/>} className="mt-6 h-12 w-full">{t("checkout")}<ArrowRight />
        </Button>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t("unpaidNote")}</p>
    </>}
    </QuoteSummary>
    </div>;
}
