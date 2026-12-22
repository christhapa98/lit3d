import { cn } from "cn";
import { useTranslations } from "next-intl";
import { orderStages } from "@/modules/studio/data/order-stages";
function tone(status: string) {
  if (status === "received") return "bg-blue-600 dark:bg-blue-400";
  if (status === "completed") return "bg-emerald-600 dark:bg-emerald-400";
  if (status === "cancelled") return "bg-muted-foreground/50";
  return (orderStages.fulfillment as readonly string[]).includes(status) ? "bg-foreground" : "bg-amber-500";
}
export function OrderStatus({ status }: { status: string }) {
  const t = useTranslations("Store");
  return <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap"><span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", tone(status))} />{t(`status_${status}`)}</span>;
}
