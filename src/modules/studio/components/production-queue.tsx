"use client";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { money } from "@/core/commerce/pricing";
import type { Order } from "@/core/commerce/types";
import { ProductionOrder } from "@/modules/studio/components/production-order";
import { useProductionFilter } from "@/modules/studio/hooks/use-production-filter";
export function ProductionQueue({ orders, onUpdate, pending, onSearch, children }: { orders: Order[]; onUpdate: (value: { id: string; status: string; payment_status: string; revision?: number; production?: Order["production"] }) => void; pending: boolean; onSearch: (query: string) => void; children?: React.ReactNode }) {
  const t = useTranslations("Commerce"), locale = useLocale(), queue = useProductionFilter(orders, onSearch);
  return <section className="rounded-xl border border-border bg-card p-5 sm:p-6"><h2 className="text-base font-semibold">{t("productionQueue")}</h2><p className="mt-1 text-xs text-muted-foreground">{t("recentMetrics", { open: queue.open, revenue: money(queue.paid, locale) })}</p><form onSubmit={queue.submitSearch} className="mt-5 flex items-end gap-3"><div className="min-w-0 flex-1"><Label htmlFor="order-search" className="sr-only">{t("searchOrders")}</Label><Input id="order-search" type="search" value={queue.query} onChange={event => queue.setQuery(event.target.value)} maxLength={120} className="h-10 bg-background" /></div><Button type="submit" variant="outline" className="h-10" disabled={pending}>{t("searchAllOrders")}</Button></form>{queue.filtered.map(order => <ProductionOrder key={`${order.id}:${order.revision ?? order.events?.length}:${order.status}:${order.payment_status}`} order={order} onUpdate={onUpdate} pending={pending} />)}{!queue.filtered.length && <p className="my-10 rounded-lg bg-muted/40 px-5 py-12 text-center text-sm text-muted-foreground">{t("noOrders")}</p>}{children}</section>;
}
