import { useLocale, useTranslations } from "next-intl";
import { money } from "@/core/commerce/pricing";
import type { CatalogOffer } from "@/core/commerce/types";

export function ProductOffer({ offer }: { offer?: CatalogOffer }) {
  const t = useTranslations("Store");
  const locale = useLocale();
  if (!offer?.configured) {
    return <p className="text-xs text-muted-foreground">{t("pricePending")}</p>;
  }
  if (!offer.approved) {
    return <p className="text-xs text-muted-foreground">{t("approvalPending")}</p>;
  }
  if (!offer.estimate) {
    return null;
  }
  const price = offer.estimate;
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{t("startingPrice", { price: money(price.unitMinor, locale) })}</p>
      <p className="text-xs text-muted-foreground">
        {price.materials.join(", ") || t("materialUnknown")} · {t("printDuration", { count: Math.ceil(price.printHours * 10) / 10 })}
      </p>
      <p className="text-xs text-muted-foreground">{t("cardLeadDays", { count: price.leadDays })}</p>
    </div>
  );
}
