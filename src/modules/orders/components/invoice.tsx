"use client";
import { useLocale, useTranslations } from "next-intl";
import { Printer, FileText } from "lucide-react";
import { InvoiceItems } from "@/modules/orders/components/invoice-items";
import { Button } from "@/components/ui/button";
import { money } from "@/core/commerce/pricing";
import type { Order } from "@/core/commerce/types";
import { DeliveryDetails } from "@/components/delivery-details";
export function Invoice({ order }: {
    order: Order;
}) {
    const commerce = useTranslations("Commerce");
    const t = useTranslations("Store"), locale = useLocale();
    return <section className="min-w-0">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden"><h2 className="flex items-center gap-2 text-sm font-medium"><FileText className="size-4" />{t("invoice")}</h2><Button onClick={() => window.print()} variant="outline" className="h-11"><Printer />{t("downloadInvoice")}</Button></div>
    <article className="invoice-document store-enter border-y border-border bg-background py-8 sm:py-10 print:border-0 print:p-0">
    <div className="flex flex-wrap justify-between gap-6 border-b-2 border-foreground pb-8">
    <div>
    <h2 className="text-3xl font-medium tracking-tight">{order.business.name}</h2>
    <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{order.business.address}</p>
    <p className="mt-1 text-sm text-muted-foreground">{order.business.email}</p>{order.business.taxId && <p className="mt-1 text-sm">{t("taxId")}: {order.business.taxId}</p>}</div>
    <div>
    <h3 className="text-xs tracking-widest uppercase text-muted-foreground">{t("invoice")}</h3>
    <p className="mt-2 font-mono text-sm">{order.invoice_number}</p>
    <p className="mt-1 text-sm text-muted-foreground">{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Asia/Kathmandu" }).format(new Date(order.created_at))}</p>
    <p className="mt-3 text-xs font-medium">{t(`payment_${order.payment_status}`)}</p>
    </div>
    </div>
    <div className="break-inside-avoid py-8">
    <p className="text-xs text-muted-foreground">{t("billTo")}</p>
    <p className="mt-2 font-medium">{order.customer.name}</p>
    <p className="text-sm text-muted-foreground">{order.customer.email}</p>
    <p className="text-sm text-muted-foreground">{order.customer.phone}</p>
    <DeliveryDetails customer={order.customer} />
    </div>
    <InvoiceItems order={order} />
    {order.fulfillment?.paymentMethod === "cash_delivery" && <div className="ml-auto mt-6 flex max-w-sm justify-between gap-6 text-sm"><span>{commerce("deliveryFee")}</span><span>{money(order.fulfillment.deliveryFeeMinor || 0, locale)}</span></div>}
    {!!order.tax_minor && <div className="ml-auto mt-6 flex max-w-sm justify-between gap-6 text-sm"><span>{order.tax_label || commerce("tax")}</span><span>{money(order.tax_minor, locale)}</span></div>}
    <div className="ml-auto mt-8 flex max-w-sm break-inside-avoid justify-between gap-6 border-t-2 border-foreground pt-5 text-xl font-medium tabular-nums">
    <span>{t("total")}</span>
    <span>{money(order.total_minor, locale)}</span>
    </div>
    <p className="mt-10 break-inside-avoid border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">{t("invoiceNote")}</p>
    </article>
    </section>;
}
