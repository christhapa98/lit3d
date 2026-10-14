"use client";
import { FieldGuidance } from "@/modules/studio/components/field-guidance";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
export function OfferFields({ form, index }: { form: UseFormReturn<BusinessSettings>; index: number }) {
  const t = useTranslations("Commerce");
  const textFields = ["sku", "modelId", "profileId", "title", "dimensions", "material", "licenseReference", "licenseExpires"] as const;
  return <div className="grid gap-4 sm:grid-cols-2">
    {textFields.map(key => <div key={key}><Label htmlFor={`offer-${index}-${key}`}>{t(key)}</Label><Input id={`offer-${index}-${key}`} type={key === "licenseExpires" ? "date" : "text"} {...form.register(`commerce.offers.${index}.${key}`, { setValueAs: value => key === "licenseExpires" && !value ? undefined : value })} className="mt-2 h-11" aria-describedby={`offer-${index}-${key}-help`} aria-invalid={!!form.formState.errors.commerce?.offers?.[index]?.[key]} /><FieldGuidance id={`offer-${index}-${key}-help`} guide={key === "licenseReference" || key === "licenseExpires" ? "license" : key === "sku" ? "sku" : key === "modelId" || key === "profileId" ? "identifiers" : "product"} error={form.formState.errors.commerce?.offers?.[index]?.[key]} /></div>)}
    {(["unitMinor", "leadDays"] as const).map(key => <div key={key}><Label htmlFor={`offer-${index}-${key}`}>{t(key)}</Label><Input id={`offer-${index}-${key}`} type="number" min={1} step={1} {...form.register(`commerce.offers.${index}.${key}`, { valueAsNumber: true })} className="mt-2 h-11" /><FieldGuidance id={`offer-${index}-${key}-help`} guide={key === "unitMinor" ? "priceMinor" : "leadTime"} error={form.formState.errors.commerce?.offers?.[index]?.[key]} /></div>)}
    <div className="sm:col-span-2"><Label htmlFor={`offer-${index}-colors`}>{t("colors")}</Label><Input id={`offer-${index}-colors`} defaultValue={form.getValues(`commerce.offers.${index}.colors`)?.join(", ")} onChange={event => form.setValue(`commerce.offers.${index}.colors`, event.target.value.split(",").map(value => value.trim()).filter(Boolean), { shouldValidate: true })} className="mt-2 h-11" /><FieldGuidance id={`offer-${index}-colors-help`} guide="colors" /></div>
    {(["includes", "instructions"] as const).map(key => <div key={key} className="sm:col-span-2"><Label htmlFor={`offer-${index}-${key}`}>{t(key)}</Label><Textarea id={`offer-${index}-${key}`} {...form.register(`commerce.offers.${index}.${key}`)} className="mt-2" /><FieldGuidance id={`offer-${index}-${key}-help`} guide="contents" error={form.formState.errors.commerce?.offers?.[index]?.[key]} /></div>)}
    <div className="flex items-center gap-3 sm:col-span-2"><Checkbox id={`offer-active-${index}`} checked={form.watch(`commerce.offers.${index}.active`) || false} onCheckedChange={value => form.setValue(`commerce.offers.${index}.active`, value, { shouldValidate: true })} /><Label htmlFor={`offer-active-${index}`}>{t("activeOffer")}</Label></div>
  </div>;
}
