import { useTranslations } from "next-intl";
import { cn } from "cn";
import type { Order } from "@/core/commerce/types";
import { orderStage } from "@/modules/orders/data/order-stage";
export function OrderTracker({ order }: { order: Order }) {
  const t = useTranslations("CustomerFlow"), store = useTranslations("Store");
  if (order.status === "cancelled") return <p className="mt-4 border-l-2 border-foreground pl-4 text-sm">{store("status_cancelled")}</p>;
  const delivery = order.fulfillment?.paymentMethod === "cash_delivery";
  const stage = order.status === "completed" && !delivery ? 4 : orderStage(order.status);
  const steps = delivery ? ["received", "confirmed", "printing", "ready", "dispatched", "completed"] : ["received", "confirmed", "printing", "ready", "completed"];
  return <section className="mt-5 space-y-4"><ol aria-label={t("tracking")} className="space-y-0">{steps.map((status, index) => <li key={`${status}:${index}`} aria-current={stage === index ? "step" : undefined} className={cn("border-l-2 px-4 py-3 text-sm transition-colors duration-200 motion-reduce:transition-none", index < stage ? "border-foreground text-foreground" : index === stage ? "border-foreground bg-muted/50 font-semibold" : "border-border text-muted-foreground")}>{index + 1}. {store(`status_${status}`)}</li>)}</ol><p className="text-sm text-muted-foreground">{t(`next_${order.status}`)}</p></section>;
}
