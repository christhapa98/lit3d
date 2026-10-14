import { useTranslations } from "next-intl";
import type { Order } from "@/core/commerce/types";
export function DeliveryDetails({ customer }: { customer: Order["customer"] }) {
  const t = useTranslations("Commerce"), address = customer.deliveryAddress;
  if (!address) return null;
  return <section className="mt-4 space-y-1 text-sm"><h3 className="font-medium">{t("deliveryAddress")}</h3><p className="whitespace-pre-line">{address.street}</p><p>{address.city}{address.district ? `, ${address.district}` : ""}</p>{address.country === "NP" && <p>{t("nepal")}</p>}{address.landmark && <p>{address.landmark}</p>}<p>{customer.phone}</p></section>;
}
