import { ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { money } from "@/core/commerce/pricing";
import type { AttentionItem } from "@/modules/studio/data/order-overview";
import { StudioPanel } from "@/modules/studio/components/studio-panel";
const visible = 6;
export function AttentionList({ items, onOrder, onAll }: { items: AttentionItem[]; onOrder: (id: string) => void; onAll: () => void }) {
  const t = useTranslations("Admin"), locale = useLocale();
  return <StudioPanel title={t("attention")} description={t("attentionHelp")} action={<Button variant="outline" onClick={onAll}>{t("viewOrders")}</Button>}>
    {!items.length && <p className="rounded-lg bg-muted/50 px-5 py-10 text-center text-sm text-muted-foreground">{t("attentionEmpty")}</p>}
    <ul className="-mx-2 divide-y divide-border">{items.slice(0, visible).map(({ order, reason }) => <li key={order.id}>
      <button type="button" onClick={() => onOrder(order.id)} className="flex w-full items-center gap-4 rounded-md px-2 py-3 text-left outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50">
        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{order.customer.name}</span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{t(`attention_${reason}`)} · <span className="font-mono">{order.invoice_number}</span></span></span>
        <span className="text-sm tabular-nums">{money(order.total_minor, locale)}</span><ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
      </button></li>)}</ul>
    {items.length > visible && <p className="mt-3 text-xs text-muted-foreground">{t("attentionMore", { count: items.length - visible })}</p>}
  </StudioPanel>;
}
