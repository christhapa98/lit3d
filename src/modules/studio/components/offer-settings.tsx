"use client";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { OfferFields } from "@/modules/studio/components/offer-fields";
export function OfferSettings({ form }: { form: UseFormReturn<BusinessSettings> }) {
  const t = useTranslations("Commerce");
  const offers = useFieldArray({ control: form.control, name: "commerce.offers" });
  function add() { offers.append({ sku: "", modelId: "", profileId: "", title: "", dimensions: "", material: "", colors: [], includes: "", instructions: "", active: false, unitMinor: 1, leadDays: 1, licenseReference: "" }); }
  return <section className="space-y-5">
    <h3 className="text-lg font-semibold">{t("sellableOffers")}</h3><p className="text-sm text-muted-foreground">{t("offersNote")}</p>
    {offers.fields.map((field, index) => <fieldset key={field.id} className="rounded-lg border border-border p-4"><legend className="px-2 text-sm font-medium">{t("offerNumber", { count: index + 1 })}</legend><OfferFields form={form} index={index} /><Button type="button" variant="destructive" onClick={() => offers.remove(index)} className="mt-4 h-11">{t("removeOffer")}</Button></fieldset>)}
    <Button type="button" variant="outline" onClick={add} className="h-11">{t("addOffer")}</Button>
  </section>;
}
