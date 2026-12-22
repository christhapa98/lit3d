"use client";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Order } from "@/core/commerce/types";
import { ProductionOrder, type OrderUpdate } from "@/modules/studio/components/production-order";
import { StageTabs } from "@/modules/studio/components/stage-tabs";
import { useProductionFilter } from "@/modules/studio/hooks/use-production-filter";
export function ProductionQueue({ orders, onUpdate, pending, onSearch, children }: { orders: Order[]; onUpdate: (value: OrderUpdate) => void; pending: boolean; onSearch: (query: string) => void; children?: React.ReactNode }) {
  const t = useTranslations("Commerce"), admin = useTranslations("Admin"), queue = useProductionFilter(orders, onSearch);
  return <section aria-label={t("productionQueue")}>
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <StageTabs stages={queue.stages} stage={queue.stage} onStage={queue.setStage} />
      <form onSubmit={queue.submitSearch} className="flex items-center gap-2 xl:w-[26rem]">
        <div className="relative min-w-0 flex-1"><Search aria-hidden="true" className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" /><Label htmlFor="order-search" className="sr-only">{t("searchOrders")}</Label><Input id="order-search" type="search" placeholder={t("searchOrders")} value={queue.query} onChange={event => queue.setQuery(event.target.value)} maxLength={120} className="h-10 bg-card pl-9" /></div>
        <Button type="submit" variant="outline" className="h-10" disabled={pending}>{t("searchAllOrders")}</Button>
      </form>
    </div>
    <div className="mt-4 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {queue.filtered.map(order => <ProductionOrder key={`${order.id}:${order.revision ?? order.events?.length}:${order.status}:${order.payment_status}`} order={order} onUpdate={onUpdate} pending={pending} />)}
      {!queue.filtered.length && <p className="px-5 py-16 text-center text-sm text-muted-foreground">{t("noOrders")}</p>}
    </div>
    <p className="mt-3 text-xs text-muted-foreground">{admin("stageScope")}</p>
    {children}
  </section>;
}
