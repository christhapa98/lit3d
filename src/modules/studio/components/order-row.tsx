import { cn } from "cn";
import { ChevronDown } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { money } from "@/core/commerce/pricing";
import type { Order } from "@/core/commerce/types";
import { OrderStatus } from "@/modules/studio/components/order-status";
export function OrderRow({ order, expanded, onToggle }: { order: Order; expanded: boolean; onToggle: () => void }) {
  const t = useTranslations("Store"), admin = useTranslations("Admin"), locale = useLocale(), format = useFormatter();
  return <button type="button" aria-expanded={expanded} aria-controls={`order-${order.id}-details`} onClick={onToggle}
    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 text-left outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_6rem_8.5rem_1rem]">
    <span className="min-w-0"><span className="block truncate text-sm font-medium">{order.customer.name}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{order.items.map(item => `${item.title} × ${item.quantity}`).join("; ")}</span></span>
    <span className="order-last flex flex-wrap items-center gap-2 lg:order-none"><OrderStatus status={order.status} />{order.cancellation_request && <Badge variant="destructive">{admin("attention_cancellation")}</Badge>}</span>
    <span className="order-last justify-self-end lg:order-none lg:justify-self-start"><Badge variant={order.payment_status === "paid" ? "secondary" : "outline"}>{t(`payment_${order.payment_status}`)}</Badge></span>
    <span className="text-right"><span className="block text-sm font-medium tabular-nums">{money(order.total_minor, locale)}</span><span className="mt-1 block text-xs text-muted-foreground">{format.dateTime(new Date(order.created_at), { day: "numeric", month: "short", year: "numeric" })}</span></span>
    <ChevronDown aria-hidden="true" className={cn("hidden size-4 text-muted-foreground transition-transform motion-reduce:transition-none lg:block", expanded && "rotate-180")} />
  </button>;
}
