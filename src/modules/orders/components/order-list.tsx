import { ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/core/i18n/routing";
import { money } from "@/core/commerce/pricing";
import type { Order } from "@/core/commerce/types";
export function OrderList({ orders }: { orders: Order[] }) {
  const t = useTranslations("Store"), locale = useLocale();
  return <div className="mt-8 divide-y divide-border border-y border-border">{orders.map(order => <Link key={order.id} href={`/orders/${order.id}`} className="group grid gap-4 py-6 motion-safe:transition-colors hover:bg-muted/40 sm:grid-cols-[minmax(0,1fr)_180px_160px_24px] sm:items-center">
    <div><p className="font-mono text-xs text-muted-foreground">{order.invoice_number} · <time dateTime={order.created_at}>{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Asia/Kathmandu" }).format(new Date(order.created_at))}</time></p><p className="mt-3 line-clamp-2 font-medium">{order.items.map(item => `${item.title} × ${item.quantity}`).join(" · ")}</p></div>
    <div className="text-sm"><p>{t(`status_${order.status}`)}</p><p className="mt-1 text-xs text-muted-foreground">{t(`payment_${order.payment_status}`)}</p></div>
    <p className="font-medium tabular-nums sm:text-right">{money(order.total_minor, locale)}</p><ArrowUpRight aria-hidden="true" className="hidden size-4 text-muted-foreground motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 sm:block" />
  </Link>)}</div>;
}
