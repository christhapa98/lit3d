import { OrderTracker } from "@/modules/orders/components/order-tracker";
import { useLocale, useTranslations } from "next-intl";
import type { Order } from "@/core/commerce/types";
export function OrderProgress({ order }: { order: Order }) {
  const t = useTranslations("Store"), commerce = useTranslations("Commerce"), locale = useLocale();
  return <section className="store-enter">
    <h2 className="font-semibold">{commerce("orderProgress")}</h2><OrderTracker order={order} />
    {order.production?.readyDate && <p className="mt-3 text-sm">{commerce("readyDate")}: {order.production.readyDate}</p>}
    {order.fulfillment && <div className="mt-4 space-y-2 text-sm"><p className="font-medium">{order.fulfillment.paymentMethod === "cash_delivery" ? commerce("homeDelivery") : commerce("pickupIn", { city: order.fulfillment.city })}</p><p className="whitespace-pre-line text-muted-foreground">{order.fulfillment.instructions}</p><p className="font-medium">{commerce(order.fulfillment.paymentMethod)}</p><p className="whitespace-pre-line text-muted-foreground">{order.fulfillment.paymentInstructions}</p></div>}
    {order.fulfillment && <details className="mt-6 border-t border-border pt-4"><summary className="cursor-pointer text-sm">{commerce("agreedPolicies")}</summary><p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{order.fulfillment.cancellationPolicy}</p><p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{order.fulfillment.returnsPolicy}</p>{order.fulfillment.privacyPolicy && <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{order.fulfillment.privacyPolicy}</p>}</details>}
    <ol className="mt-6 space-y-4 border-t border-border pt-6">{order.events?.map(event => <li key={`${event.id ?? event.at}:${event.status}:${event.payment_status}`} className="flex flex-wrap justify-between gap-2 text-sm"><span>{event.note === "cancellation_requested" ? commerce("cancellationRequested") : `${t(`status_${event.status}`)} · ${t(`payment_${event.payment_status}`)}`}</span><time className="text-xs text-muted-foreground" dateTime={event.at}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(event.at))}</time></li>)}</ol>
  </section>;
}
