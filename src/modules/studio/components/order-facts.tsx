import { useTranslations } from "next-intl";
import { DeliveryDetails } from "@/components/delivery-details";
import type { Order } from "@/core/commerce/types";
export function OrderFacts({ order }: { order: Order }) {
  const t = useTranslations("Admin");
  return <div className="space-y-5 text-sm">
    <div><h3 className="font-medium">{t("invoice")}</h3><p className="mt-1 font-mono text-muted-foreground">{order.invoice_number}</p></div>
    <div><h3 className="font-medium">{t("items")}</h3><ul className="mt-1 space-y-1 text-muted-foreground">{order.items.map(item => <li key={item.key}>{item.title} × {item.quantity}{item.color ? ` · ${item.color}` : ""}</li>)}</ul></div>
    <div><h3 className="font-medium">{t("customer")}</h3><p className="mt-1 break-words text-muted-foreground">{order.customer.email}</p>{!order.customer.deliveryAddress && <p className="text-muted-foreground">{order.customer.phone}</p>}</div>
    <DeliveryDetails customer={order.customer} />
    {order.customer.notes && <div><h3 className="font-medium">{t("customerNote")}</h3><p className="mt-1 whitespace-pre-line text-muted-foreground">{order.customer.notes}</p></div>}
  </div>;
}
