import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/core/i18n/routing";
import { money } from "@/core/commerce/pricing";
import type { Order } from "@/core/commerce/types";
export function OrderSummary({ order }: { order: Order }) {
  const t = useTranslations("Store"), flow = useTranslations("CustomerFlow"), locale = useLocale();
  return <header className="store-enter mb-8 border-b border-border pb-8 print:hidden">
    <Link href="/orders" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">← {t("yourOrders")}</Link>
    <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
      <div><p className="font-mono text-xs text-muted-foreground">{order.invoice_number}</p><h1 className="mt-3 text-3xl font-medium tracking-tight md:text-5xl">{flow(order.status === "received" ? "orderReceived" : "orderDetails")}</h1></div>
      <div className="text-left sm:text-right"><p className="text-xs text-muted-foreground">{t("total")}</p><p className="mt-2 text-2xl font-medium tabular-nums">{money(order.total_minor, locale)}</p><p className="mt-2 text-sm text-muted-foreground">{t(`status_${order.status}`)} · {t(`payment_${order.payment_status}`)}</p></div>
    </div>
    <p className="mt-5 max-w-2xl text-sm leading-6 text-muted-foreground">{flow("orderNextStep")}</p>
  </header>;
}
