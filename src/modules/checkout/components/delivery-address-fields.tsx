"use client";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import type { customerSchema } from "@/core/commerce/order-schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
export function DeliveryAddressFields({ form, cities, nationwide = false }: { form: UseFormReturn<z.infer<typeof customerSchema>>; cities: string[]; nationwide?: boolean }) {
  const t = useTranslations("Commerce"), store = useTranslations("Store");
  return <fieldset className="space-y-4 rounded-xl border border-border p-5"><legend className="px-2 font-medium">{t("deliveryAddress")}</legend>
    <div><Label htmlFor="delivery-street">{t("streetAddress")}</Label><Input id="delivery-street" autoComplete="street-address" className="mt-2 h-11" {...form.register("deliveryAddress.street")} aria-invalid={!!form.formState.errors.deliveryAddress?.street} />{form.formState.errors.deliveryAddress?.street && <p role="alert" className="mt-2 text-xs text-destructive">{store("invalidField")}</p>}</div>
    {nationwide && <><input type="hidden" {...form.register("deliveryAddress.country")} value="NP" /><p className="text-sm text-muted-foreground">{t("allNepal")}</p><div><Label htmlFor="delivery-district">{t("district")}</Label><Input id="delivery-district" autoComplete="address-level1" className="mt-2 h-11" {...form.register("deliveryAddress.district")} aria-invalid={!!form.formState.errors.deliveryAddress?.district} />{form.formState.errors.deliveryAddress?.district && <p role="alert" className="mt-2 text-xs text-destructive">{store("invalidField")}</p>}</div></>}
    <div><Label htmlFor="delivery-city">{t("deliveryCity")}</Label>{nationwide ? <Input id="delivery-city" autoComplete="address-level2" className="mt-2 h-11" {...form.register("deliveryAddress.city")} /> : <Select value={form.watch("deliveryAddress.city") || ""} onValueChange={value => { if (value) form.setValue("deliveryAddress.city", value, { shouldValidate: true, shouldDirty: true }); }}><SelectTrigger id="delivery-city" className="mt-2 w-full"><SelectValue /></SelectTrigger><SelectContent>{cities.map(city => <SelectItem key={city} value={city}>{city}</SelectItem>)}</SelectContent></Select>}{form.formState.errors.deliveryAddress?.city && <p role="alert" className="mt-2 text-xs text-destructive">{store("invalidField")}</p>}</div>
    <div><Label htmlFor="delivery-landmark">{t("landmark")}</Label><Input id="delivery-landmark" className="mt-2 h-11" {...form.register("deliveryAddress.landmark")} /></div>
  </fieldset>;
}
