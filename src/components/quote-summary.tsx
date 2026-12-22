"use client";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "cn";
import type { CartQuoteResult } from "@/core/hooks/use-cart-quote";
import { errorCode } from "@/core/commerce/client-error";
import { Link } from "@/core/i18n/routing";
import { Button } from "@/components/ui/button";
import { QuoteBreakdown } from "@/components/quote-breakdown";

export function QuoteSummary({ children, quote, showReviewLink = false }: {
    children?: React.ReactNode;
    quote: CartQuoteResult;
    showReviewLink?: boolean;
}) {
    const flow = useTranslations("CustomerFlow"), t = useTranslations("Store"), errors = useTranslations("CommerceErrors"), locale = useLocale();
    return <aside aria-busy={quote.isUpdating} className="h-fit min-w-0 border-t border-border bg-muted/50 p-6 lg:sticky lg:top-24">
        <h2 className="font-medium">{t("orderSummary")}</h2>
        {quote.isPending && <p role="status" className="mt-6 text-sm text-muted-foreground">{t("calculating")}</p>}
        {quote.error && <div className="mt-6 text-sm leading-relaxed">
            <p role="alert" className="text-muted-foreground">{errors(errorCode(quote.error))}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
                <Button type="button" variant="outline" disabled={quote.isFetching} onClick={() => { void quote.refetch(); }} className="h-11">{flow("retry")}</Button>
                {showReviewLink && <Link href="/cart" className="inline-flex min-h-11 items-center underline">{flow("reviewCart")}</Link>}
            </div>
        </div>}
        {!quote.error && quote.data && <div className={cn("transition-opacity motion-reduce:transition-none", quote.isUpdating && "opacity-50")}>
            <QuoteBreakdown quote={quote.data} locale={locale} />
        </div>}
        {children}
    </aside>;
}
