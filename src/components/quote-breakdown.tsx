"use client";
import { useTranslations } from "next-intl";
import type { CartQuote } from "@/core/hooks/use-cart-quote";
import { money } from "@/core/commerce/pricing";

export function QuoteBreakdown({ quote, locale }: { quote: CartQuote; locale: string }) {
    const t = useTranslations("Store"), flow = useTranslations("CustomerFlow"), commerce = useTranslations("Commerce"), errors = useTranslations("CommerceErrors");
    const delivered = quote.fulfillment?.paymentMethod === "cash_delivery";
    return <>
        {quote.deliveryUnavailable && <p role="alert" className="mt-4 text-sm text-destructive">{errors("DELIVERY_UNAVAILABLE")}</p>}
        <ul className="my-6 space-y-3">{quote.items.map(line => <li key={line.key} className="flex justify-between gap-4 text-sm">
            <span className="line-clamp-2 text-muted-foreground">{line.title}{line.color ? ` · ${line.color}` : ""} × {line.quantity}</span>
            <span className="shrink-0 tabular-nums">{money(line.totalMinor, locale)}</span>
        </li>)}</ul>
        {delivered && <div className="mb-4 flex justify-between gap-4 text-sm"><span>{commerce("deliveryFee")}</span><span className="text-right tabular-nums">{quote.deliveryFeePending ? flow("deliveryAtCheckout") : money(quote.deliveryFeeMinor || 0, locale)}</span></div>}
        {!!quote.taxMinor && <div className="mb-4 flex justify-between gap-4 text-sm"><span>{quote.taxLabel || commerce("tax")}</span><span className="tabular-nums">{money(quote.taxMinor, locale)}</span></div>}
        <div className="flex items-baseline justify-between gap-4 border-t border-border pt-5">
            <span>{t(quote.deliveryFeePending ? "subtotal" : "total")}</span>
            <strong className="shrink-0 tabular-nums">{money(quote.totalMinor, locale)}</strong>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{t("leadDays", { count: quote.leadDays })}</p>
        <p className="mt-3 text-xs text-muted-foreground">{delivered ? commerce("homeDelivery") : t("pickupOnly")}</p>
    </>;
}
