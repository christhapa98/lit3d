"use client";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { OrderPages } from "@/components/order-pages";
import { useOrders } from "@/modules/orders/hooks/use-orders";
import { CancellationRequest } from "@/modules/orders/components/cancellation-request";
import { OrderProgress } from "@/modules/orders/components/order-progress";
import { ProductReviewForm } from "@/modules/orders/components/product-review-form";
import { Invoice } from "@/modules/orders/components/invoice";
import { errorCode } from "@/core/commerce/client-error";
import { OrderSummary } from "@/modules/orders/components/order-summary";
import { OrdersPending } from "@/modules/orders/components/orders-pending";
import { OrderList } from "@/modules/orders/components/order-list";
import { Link } from "@/core/i18n/routing";
export function OrdersContent({ id }: {
    id?: string;
}) {
    const flow = useTranslations("CustomerFlow");
    const t = useTranslations("Store"), errors = useTranslations("CommerceErrors"), q = useOrders(id);
    if (q.isPending)
        return <OrdersPending detail={!!id} />;
    if (q.error)
        return <div className="mt-8">
        <p role="alert" className="text-sm text-muted-foreground">{errors(errorCode(q.error))}</p>
        {errorCode(q.error) === "UNAUTHORIZED" ? <Link href="/login" className="mt-4 inline-block text-sm underline">{t("signIn")}</Link> : <Button variant="outline" onClick={() => { void q.refetch(); }} className="mt-4 h-11">{flow("retry")}</Button>}
        </div>;
    if (!q.data?.length)
        return <><p className="mt-8 text-muted-foreground">{t("noOrders")}</p>{!id && q.page > 1 && <OrderPages page={q.page} hasNext={false} onPage={q.setPage} pending={q.isFetching} />}</>;
    if (id) {
        const o = q.data[0];
        return <>
        <OrderSummary order={o} />
        <div className="grid items-start gap-10 xl:grid-cols-[320px_minmax(0,1fr)] xl:gap-16">
          <aside className="min-w-0 xl:sticky xl:top-28 print:hidden"><OrderProgress order={o} /><CancellationRequest order={o} /></aside>
          <Invoice order={o} />
        </div>
        <div className="print:hidden">
        {o.status === "completed" && o.payment_status === "paid" && [...new Set(o.items.map(item => item.sku).filter((sku): sku is string => !!sku))].map(sku => <ProductReviewForm key={sku} orderId={o.id} sku={sku} />)}
        </div></>;
    }
    return <><OrderList orders={q.data} /><OrderPages page={q.page} hasNext={q.hasNext} onPage={q.setPage} pending={q.isFetching} /></>;
}
