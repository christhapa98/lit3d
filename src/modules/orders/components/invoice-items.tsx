import { useLocale, useTranslations } from "next-intl";
import { money } from "@/core/commerce/pricing";
import type { Order } from "@/core/commerce/types";
export function InvoiceItems({ order }: { order: Order }) {
  const t = useTranslations("Store"), locale = useLocale();
  return (
    <div className="overflow-x-auto print:overflow-visible">
    <table className="w-full text-left text-xs sm:text-sm print:text-[10pt]">
    <thead className="border-y border-border text-xs text-muted-foreground">
    <tr>
    <th className="py-3 font-normal">{t("item")}</th>
    <th className="px-2 py-3 font-normal sm:px-3">{t("quantity")}</th>
    <th className="px-2 py-3 text-right font-normal sm:px-3">{t("unitPrice")}</th>
    <th className="py-3 text-right font-normal">{t("total")}</th>
    </tr>
    </thead>
    <tbody>{order.items.map(i => <tr key={i.key} className="break-inside-avoid border-b border-border">
        <td className="max-w-32 py-5 pr-3 sm:max-w-none">
        <span className="font-medium">{i.title}</span>
        <p className="mt-1 text-xs text-muted-foreground">{i.profileTitle}{i.color ? ` · ${i.color}` : ""}{i.sku ? ` · ${i.sku}` : ""}</p>
        </td>
        <td className="px-2 py-3 sm:px-3">{i.quantity}</td>
        <td className="whitespace-nowrap px-2 py-3 sm:px-3 text-right">{money(i.unitMinor, locale)}</td>
        <td className="whitespace-nowrap py-3 text-right">{money(i.totalMinor, locale)}</td>
        </tr>)}</tbody>
    </table>
    </div>
  );
}
