import { useTranslations } from "next-intl";
import type { Order } from "@/core/commerce/types";
export function CheckoutInstructions({ fulfillment }: { fulfillment?: Order["fulfillment"] }) {
  const t = useTranslations("Commerce");
  return fulfillment ? <section className="space-y-3 rounded-lg border border-border p-4">
    <h3 className="font-medium">{fulfillment.paymentMethod === "cash_delivery" ? t("homeDelivery") : t("pickupIn", { city: fulfillment.city })}</h3><p className="whitespace-pre-line text-sm text-muted-foreground">{fulfillment.instructions}</p>
    <h3 className="font-medium">{t(fulfillment.paymentMethod)}</h3><p className="whitespace-pre-line text-sm text-muted-foreground">{fulfillment.paymentInstructions}</p>
  </section> : <p role="status" className="text-sm text-muted-foreground">{t("checkoutNotReady")}</p>;
}
