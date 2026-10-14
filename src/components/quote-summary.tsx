"use client";
import { useLocale, useTranslations } from "next-intl";
import type { UseQueryResult } from "@tanstack/react-query";
import type { CartQuote } from "@/core/hooks/use-cart-quote";
import { useCartQuote } from "@/core/hooks/use-cart-quote";
import { errorCode } from "@/core/commerce/client-error";
import { Link } from "@/core/i18n/routing";
import { money } from "@/core/commerce/pricing";
export function QuoteSummary({ children, quote }: {
    children?: React.ReactNode;
    quote?: UseQueryResult<CartQuote>;
}) {
    const flow = useTranslations("CustomerFlow");
    const commerce = useTranslations("Commerce");
    const t = useTranslations("Store"), errors = useTranslations("CommerceErrors"), locale = useLocale(), fallback = useCartQuote(), q = quote || fallback;
    return <aside className="min-w-0 h-fit border-t border-border bg-muted/50 p-6 lg:sticky lg:top-24">
    <h2 className="font-medium">{t("orderSummary")}</h2>{q.isPending ? <p className="mt-6 text-sm text-muted-foreground">{t("calculating")}</p> : q.error ? <p role="alert" className="mt-6 text-sm leading-relaxed text-muted-foreground">{errors(errorCode(q.error))} <Link href="/cart" className="mt-3 block underline">{flow("reviewCart")}</Link></p> : q.data && <>
        {q.data.deliveryUnavailable && <p role="alert" className="mt-4 text-sm text-destructive">{errors("DELIVERY_UNAVAILABLE")}</p>}
        <div className="my-6 space-y-3">{q.data.items.map(i => <div key={i.key} className="flex justify-between gap-4 text-sm">
            <span className="line-clamp-2 text-muted-foreground">{i.title}{i.color ? ` · ${i.color}` : ""} × {i.quantity}</span>
            <span className="shrink-0">{money(i.totalMinor, locale)}</span>
            </div>)}</div>
        {q.data.fulfillment?.paymentMethod === "cash_delivery" && <div className="mb-4 flex justify-between text-sm"><span>{commerce("deliveryFee")}</span><span>{q.data.deliveryFeePending ? flow("deliveryPending") : money(q.data.deliveryFeeMinor || 0, locale)}</span></div>}
        {!!q.data.taxMinor && <div className="mb-4 flex justify-between text-sm"><span>{q.data.taxLabel || commerce("tax")}</span><span>{money(q.data.taxMinor, locale)}</span></div>}
        <div className="flex justify-between border-t border-border pt-5">
        <span>{q.data.deliveryFeePending ? flow("productSubtotal") : t("total")}</span>
        <strong>{money(q.data.totalMinor, locale)}</strong>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{t("leadDays", { count: q.data.leadDays })}</p>
        <p className="mt-3 text-xs text-muted-foreground">{q.data.fulfillment?.paymentMethod === "cash_delivery" ? commerce("homeDelivery") : t("pickupOnly")}</p>
        </>}{children}</aside>;
}
