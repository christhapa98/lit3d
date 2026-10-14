"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Order } from "@/core/commerce/types";
import { money } from "@/core/commerce/pricing";
import { orderTransitions } from "@/core/commerce/order-transitions";
import { ProductionFields } from "@/modules/studio/components/production-fields";
import { Button } from "@/components/ui/button";
import { DeliveryDetails } from "@/components/delivery-details";
export function ProductionOrder({ order, onUpdate, pending }: {
    order: Order;
    onUpdate: (v: {
        id: string;
        status: string;
        payment_status: string;
        revision?: number;
        production?: Order["production"];
    }) => void;
    pending: boolean;
}) {
    const t = useTranslations("Store"), locale = useLocale(), [status, setStatus] = useState(order.status), [payment, setPayment] = useState(order.payment_status);
    const [production, setProduction] = useState({ operator: order.production?.operator || "", printer: order.production?.printer || "", paymentReference: order.production?.paymentReference || "", readyDate: order.production?.readyDate || "", note: order.production?.note || "" });
    return <article className="mt-4 rounded-xl border border-border bg-card p-5">
    <div className="flex flex-wrap justify-between gap-3">
    <div>
    <p className="font-mono text-sm">{order.invoice_number}</p>
    <p className="mt-2 text-sm">{order.customer.name} · {order.customer.email}</p>
    <p className="mt-1 text-xs text-muted-foreground">{order.items.map(i => `${i.title} × ${i.quantity}`).join("; ")}</p>{order.customer.notes && <p className="mt-2 text-sm">{order.customer.notes}</p>}</div>
    <strong className="text-sm">{money(order.total_minor, locale)}</strong>
    </div>
    <details className="mt-4"><summary className="cursor-pointer py-2 text-sm font-medium">{t("status")} · {t(`status_${order.status}`)} · {t(`payment_${order.payment_status}`)}</summary><DeliveryDetails customer={order.customer} />
    <ProductionFields order={order} value={production} onChange={setProduction} />
    <div className="mt-4 flex flex-wrap items-center gap-3">
    <select aria-label={t("status")} value={status} onChange={e => setStatus(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">{[order.status, ...(orderTransitions[order.status] || []).filter(next => (next !== "dispatched" || order.fulfillment?.paymentMethod === "cash_delivery") && !(next === "completed" && order.status === "ready" && order.fulfillment?.paymentMethod === "cash_delivery"))].map(s => <option key={s} value={s}>{t(`status_${s}`)}</option>)}</select>
    <select aria-label={t("paymentStatus")} value={payment} onChange={e => setPayment(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">{["unpaid", "paid", "refunded"].map(s => <option key={s} value={s}>{t(`payment_${s}`)}</option>)}</select>
    <Button variant="outline" disabled={pending} onClick={() => onUpdate({ id: order.id, status, payment_status: payment, production, revision: order.revision || 0 })} className="h-10">{t("saveStatus")}</Button>
    </div>
    </details></article>;
}
