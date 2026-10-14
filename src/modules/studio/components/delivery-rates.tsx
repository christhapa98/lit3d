"use client";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export function DeliveryRates({ form }: { form: UseFormReturn<BusinessSettings> }) {
  const t = useTranslations("CustomerFlow"), rates = useFieldArray({ control: form.control, name: "commerce.deliveryRateBands" });
  return <section className="space-y-4 border-t border-border pt-5"><h4 className="font-medium">{t("deliveryRates")}</h4><p className="text-xs text-muted-foreground">{t("ratesNote")}</p><Label htmlFor="packaging-grams">{t("packaging")}</Label><Input id="packaging-grams" type="number" min={0} {...form.register("commerce.packagingGrams", { setValueAs: value => value === "" ? undefined : Number(value) })} />{rates.fields.map((rate, index) => <fieldset key={rate.id} className="grid gap-3 rounded-lg bg-muted/30 p-3 sm:grid-cols-3">{(["city", "maxWeightGrams", "feeMinor"] as const).map(key => <div key={key}><Label htmlFor={`rate-${index}-${key}`}>{t(key)}</Label><Input id={`rate-${index}-${key}`} type={key === "city" ? "text" : "number"} {...form.register(`commerce.deliveryRateBands.${index}.${key}`, { setValueAs: value => key === "city" ? value : Number(value) })} className="mt-2" /></div>)}<Button type="button" variant="ghost" onClick={() => rates.remove(index)}>{t("removeRate")}</Button></fieldset>)}<Button type="button" variant="outline" onClick={() => rates.append({ city: "*", maxWeightGrams: 1000, feeMinor: 0 })}>{t("addRate")}</Button></section>;
}
