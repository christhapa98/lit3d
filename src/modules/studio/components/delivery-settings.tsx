"use client";
import { DeliveryRates } from "@/modules/studio/components/delivery-rates";
import { FieldGuidance } from "@/modules/studio/components/field-guidance";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
export function DeliverySettings({ form }: { form: UseFormReturn<BusinessSettings> }) {
  const t = useTranslations("Commerce");
  if (form.watch("commerce.paymentMethod") !== "cash_delivery") return null;
  return <section className="space-y-4 rounded-lg border border-border p-4">
    <h3 className="font-medium">{t("deliverySettings")}</h3>
    <div><Label htmlFor="delivery-coverage">{t("deliveryCoverage")}</Label><Select value={form.watch("commerce.deliveryCoverage") || "cities"} onValueChange={value => { if (value === "cities" || value === "nepal") form.setValue("commerce.deliveryCoverage", value, { shouldValidate: true, shouldDirty: true }); }}><SelectTrigger id="delivery-coverage" className="mt-2 w-full"><SelectValue>{t(form.watch("commerce.deliveryCoverage") === "nepal" ? "allNepal" : "selectedCities")}</SelectValue></SelectTrigger><SelectContent><SelectItem value="nepal">{t("allNepal")}</SelectItem><SelectItem value="cities">{t("selectedCities")}</SelectItem></SelectContent></Select></div>
    {form.watch("commerce.deliveryCoverage") !== "nepal" && <div><Label htmlFor="delivery-cities">{t("deliveryCities")}</Label><Input id="delivery-cities" className="mt-2" defaultValue={(form.getValues("commerce.deliveryCities") || []).join(", ")} onChange={event => form.setValue("commerce.deliveryCities", event.target.value.split(",").map(city => city.trim()).filter(Boolean), { shouldValidate: true, shouldDirty: true })} /><p className="mt-2 text-xs text-muted-foreground">{t("deliveryCitiesNote")}</p></div>}
    <div><Label htmlFor="delivery-fee">{t("deliveryFeeMinor")}</Label><Input id="delivery-fee" type="number" min={0} step={1} className="mt-2" {...form.register("commerce.deliveryFeeMinor", { setValueAs: value => value === "" ? undefined : Number(value) })} aria-invalid={!!form.formState.errors.commerce?.deliveryFeeMinor} aria-describedby="delivery-fee-help" /><FieldGuidance id="delivery-fee-help" guide="deliveryFee" error={form.formState.errors.commerce?.deliveryFeeMinor} /></div>
    <div><Label htmlFor="delivery-instructions">{t("deliveryInstructions")}</Label><Textarea id="delivery-instructions" className="mt-2" {...form.register("commerce.deliveryInstructions")} /><FieldGuidance id="delivery-instructions-help" guide="instructions" error={form.formState.errors.commerce?.deliveryInstructions} /></div>
    <DeliveryRates form={form} />
  </section>;
}
