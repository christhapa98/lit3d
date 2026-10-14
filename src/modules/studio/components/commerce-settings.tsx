"use client";
import type { UseFormReturn } from "react-hook-form";
import { FieldGuidance } from "@/modules/studio/components/field-guidance";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import type { SetupSection } from "@/modules/studio/components/setup-navigation";
import { DeliverySettings } from "@/modules/studio/components/delivery-settings";
export function CommerceSettings({ form, section }: { form: UseFormReturn<BusinessSettings>; section: SetupSection }) {
  const t = useTranslations("Commerce");
  const fields = ["pickupCity", "supportPhone", "pickupInstructions", "paymentInstructions", "cancellationPolicy", "returnsPolicy", "privacyPolicy"] as const;
  return <section className="space-y-5">
    <div className="grid gap-5 sm:grid-cols-2">{fields.map(key => <div key={key} hidden={section !== (key.endsWith("Policy") ? "policies" : "delivery")} className={key.endsWith("Policy") ? "sm:col-span-2" : ""}><Label htmlFor={`commerce-${key}`}>{t(key)}</Label>{key === "pickupCity" || key === "supportPhone" ? <Input id={`commerce-${key}`} {...form.register(`commerce.${key}`)} className="mt-2 h-11" /> : <Textarea id={`commerce-${key}`} {...form.register(`commerce.${key}`)} className="mt-2" />}<FieldGuidance id={`commerce-${key}-help`} guide={key.endsWith("Policy") ? "policies" : key === "supportPhone" ? "phone" : key === "pickupCity" ? "city" : "instructions"} error={form.formState.errors.commerce?.[key]} /></div>)}</div>
    <div hidden={section !== "delivery"}><Label htmlFor="payment-method">{t("paymentMethod")}</Label><Select value={form.watch("commerce.paymentMethod") || "cash_pickup"} onValueChange={value => { if (value) form.setValue("commerce.paymentMethod", value, { shouldValidate: true }); }}><SelectTrigger id="payment-method" className="mt-2 w-full data-[size=default]:h-11"><SelectValue>{t(form.watch("commerce.paymentMethod") || "cash_pickup")}</SelectValue></SelectTrigger><SelectContent><SelectItem value="cash_pickup">{t("cash_pickup")}</SelectItem><SelectItem value="cash_delivery">{t("cash_delivery")}</SelectItem><SelectItem value="bank_transfer">{t("bank_transfer")}</SelectItem></SelectContent></Select></div>
    <div hidden={section !== "pricing"}><Label htmlFor="max-order-hours">{t("maxOrderHours")}</Label><Input id="max-order-hours" type="number" min={0.1} step={0.1} {...form.register("commerce.maxOrderHours", { valueAsNumber: true })} className="mt-2 h-11" /><FieldGuidance id="capacity-help" guide="capacity" error={form.formState.errors.commerce?.maxOrderHours} /></div>
    <div hidden={section !== "pricing"}><Label htmlFor="tax-rate">{t("taxRateBps")}</Label><Input id="tax-rate" type="number" min={0} max={10000} step={1} {...form.register("commerce.taxRateBps", { setValueAs: value => value === "" ? undefined : Number(value) })} className="mt-2 h-11" /><p className="mt-2 text-xs text-muted-foreground">{t("taxRateNote")}</p><FieldGuidance id="tax-help" guide="tax" error={form.formState.errors.commerce?.taxRateBps} /></div><div hidden={section !== "pricing"}><Label htmlFor="tax-label">{t("taxLabel")}</Label><Input id="tax-label" {...form.register("commerce.taxLabel")} className="mt-2 h-11" /></div>
    <div hidden={section !== "delivery"}><DeliverySettings form={form} /></div>
  </section>;
}
