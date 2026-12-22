"use client";
import { useTranslations } from "next-intl";
import type { Order } from "@/core/commerce/types";
import { Button } from "@/components/ui/button";
import { OrderFacts } from "@/modules/studio/components/order-facts";
import { OrderRow } from "@/modules/studio/components/order-row";
import { OrderSelect } from "@/modules/studio/components/order-select";
import { ProductionFields } from "@/modules/studio/components/production-fields";
import { useOrderDraft } from "@/modules/studio/hooks/use-order-draft";
import { useStudioStore } from "@/modules/studio/store/studio-slice";
export interface OrderUpdate { id: string; status: string; payment_status: string; revision?: number; production?: Order["production"] }
export function ProductionOrder({ order, onUpdate, pending }: { order: Order; onUpdate: (value: OrderUpdate) => void; pending: boolean }) {
  const t = useTranslations("Store"), draft = useOrderDraft(order);
  const expanded = useStudioStore(state => state.expandedOrderId === order.id), toggleOrder = useStudioStore(state => state.toggleOrder);
  return <article id={`order-${order.id}`} className="scroll-mt-32 lg:scroll-mt-20">
    <OrderRow order={order} expanded={expanded} onToggle={() => toggleOrder(order.id)} />
    <div id={`order-${order.id}-details`} hidden={!expanded} className="border-t border-border bg-muted/20 p-5">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <OrderFacts order={order} />
        <div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <OrderSelect id={`${order.id}-status`} label={t("status")} value={draft.status} onChange={draft.setStatus} options={draft.statuses.map(value => ({ value, label: t(`status_${value}`) }))} />
            <OrderSelect id={`${order.id}-payment`} label={t("paymentStatus")} value={draft.payment} onChange={draft.setPayment} options={["unpaid", "paid", "refunded"].map(value => ({ value, label: t(`payment_${value}`) }))} />
          </div>
          <ProductionFields order={order} value={draft.production} onChange={draft.setProduction} />
          <div className="mt-5 flex justify-end"><Button disabled={pending} onClick={() => onUpdate(draft.update)} className="h-11 px-5">{t("saveStatus")}</Button></div>
        </div>
      </div>
    </div>
  </article>;
}
