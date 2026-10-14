import { cn } from "cn";
import { Package, Clock3, Truck, Wallet } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { money } from "@/core/commerce/pricing";
import type { Order } from "@/core/commerce/types";
export function StudioOverview({ orders, total }: { orders: Order[]; total: number }) {
  const t = useTranslations("Admin"), locale = useLocale();
  const metrics = [
    { label: "totalOrders", value: total, icon: Package, tone: "bg-muted text-muted-foreground" },
    { label: "inProduction", value: orders.filter(o => ["confirmed", "queued", "printing", "quality_check"].includes(o.status)).length, icon: Clock3, tone: "bg-muted text-muted-foreground" },
    { label: "outForDelivery", value: orders.filter(o => o.status === "dispatched").length, icon: Truck, tone: "bg-muted text-muted-foreground" },
    { label: "collected", value: money(orders.filter(o => o.payment_status === "paid").reduce((sum, o) => sum + o.total_minor, 0), locale), icon: Wallet, tone: "bg-muted text-muted-foreground" },
  ];
  return <section aria-label={t("overview")}><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ label, value, icon: Icon, tone }) => <div key={label} className="rounded-lg border border-border bg-card p-5"><div className="flex items-center justify-between gap-3"><span className="text-xs font-medium text-muted-foreground">{t(label)}</span><span className={cn("rounded-lg p-2", tone)}><Icon aria-hidden="true" className="size-4" /></span></div><p className="mt-4 text-3xl font-medium tracking-tight tabular-nums">{value}</p></div>)}</div><p className="mt-3 text-xs text-muted-foreground">{t("metricsScope")}</p></section>;
}
