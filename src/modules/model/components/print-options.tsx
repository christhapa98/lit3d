"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { money } from "@/core/commerce/pricing";
import type { PrintOrderModel, Pricing } from "@/core/commerce/types";
import { usePrintOptions } from "@/modules/model/hooks/use-print-options";
import { PrintProfileSelector } from "@/modules/model/components/print-profile-selector";
import { PrintOrderAction } from "@/modules/model/components/print-order-action";

const unavailableHelp = { noProfile: "noProfileHelp", invalidProfile: "invalidProfileHelp", pricing: "pricingHelp" } as const;

export function PrintOptions({ model, pricing, approved, leadDays, selectedProfileId, onProfileChange }: {
  model: PrintOrderModel;
  pricing?: Pricing;
  approved: boolean;
  leadDays?: number;
  selectedProfileId?: string;
  onProfileChange?: (id: string) => void;
}) {
  const t = useTranslations("Store"), locale = useLocale();
  const options = usePrintOptions(model, pricing, approved, selectedProfileId);
  return <section className="border-t border-border pt-6" aria-label={t("orderPrint")}>
    <h2 className="mb-5 text-2xl font-medium tracking-tight">{t("orderPrint")}</h2>
    <PrintProfileSelector profiles={model.profiles} selectedId={options.profileId} onSelect={onProfileChange || options.setProfileId} />
    <a href="#print-files" className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">{t("printFiles")}<ArrowDown aria-hidden="true" className="size-3.5" /></a>
    <div className="mt-4 flex items-end justify-between gap-4">
      <div><Label htmlFor="quantity">{t("quantity")}</Label>
        <Input id="quantity" type="number" min={1} max={20} value={options.quantity} onChange={event => options.changeQuantity(Number(event.target.value))} className="mt-2 h-11 w-20" />
      </div>
      {options.price && <p className="text-sm text-muted-foreground">{t("unitEstimate", { price: money(options.price.unitMinor, locale) })}</p>}
    </div>
    {options.profile && <dl className="mt-6 space-y-3 text-sm">
      {options.profile.studio && <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("printProfile")}</dt><dd className="text-right">{t("studioProfile")}</dd></div>}
      <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("selectedMaterial")}</dt><dd className="text-right">{options.profile.materials.join(", ") || t("materialUnknown")}</dd></div>
      <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{t("productionTime")}</dt><dd>{options.profile.seconds > 0 ? t("hours", { count: Math.round(options.profile.seconds * options.quantity / 360) / 10 }) : t("materialUnknown")}</dd></div>
      {leadDays !== undefined && <div><dt className="sr-only">{t("productionLead")}</dt><dd className="border-t border-border pt-3 text-xs leading-relaxed">{t("leadDays", { count: leadDays })}</dd></div>}
    </dl>}
    {options.unavailable && <p id="print-unavailable" role="status" className="mt-5 text-sm leading-relaxed text-muted-foreground">{t(unavailableHelp[options.unavailable])}</p>}
    {(options.profile || !approved) && <p id="print-availability" className="mt-5 text-xs leading-relaxed text-muted-foreground">{t(approved ? "profileOrderNote" : "rightsPending")}</p>}
    <PrintOrderAction totalMinor={options.price?.totalMinor} pendingLabel={t(options.unavailable === "pricing" ? "pricePending" : "priceUnavailable")} canAdd={options.canAdd} approved={approved} onAdd={options.addToCart} />
  </section>;
}
