"use client";
import { useTranslations } from "next-intl";
import { useFormState, useWatch, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import type { customerSchema } from "@/core/commerce/order-schema";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckoutField } from "@/modules/checkout/components/checkout-field";
import { FieldError } from "@/modules/checkout/components/field-error";
export function DeliveryAddressFields({ form, cities, nationwide = false }: { form: UseFormReturn<z.infer<typeof customerSchema>>; cities: string[]; nationwide?: boolean }) {
  const t = useTranslations("Commerce"), checkout = useTranslations("Checkout");
  const errors = useFormState({ control: form.control }).errors.deliveryAddress;
  const city = useWatch({ control: form.control, name: "deliveryAddress.city" });
  const cityError = errors?.city && checkout("invalid_city");
  return <fieldset className="space-y-4 rounded-xl border border-border p-5"><legend className="px-2 font-medium">{t("deliveryAddress")}</legend>
    <CheckoutField id="delivery-street" autoComplete="street-address" label={t("streetAddress")} error={errors?.street && checkout("invalid_street")} {...form.register("deliveryAddress.street")} />
    {nationwide ? <>
      <input type="hidden" {...form.register("deliveryAddress.country")} value="NP" />
      <p className="text-sm text-muted-foreground">{t("allNepal")}</p>
      <CheckoutField id="delivery-district" autoComplete="address-level1" label={t("district")} error={errors?.district && checkout("invalid_district")} {...form.register("deliveryAddress.district")} />
      <CheckoutField id="delivery-city" autoComplete="address-level2" label={t("deliveryCity")} error={cityError} {...form.register("deliveryAddress.city")} />
    </> : <div>
      <Label htmlFor="delivery-city">{t("deliveryCity")}</Label>
      <Select value={city || ""} onValueChange={value => { if (value) form.setValue("deliveryAddress.city", value, { shouldValidate: true, shouldDirty: true }); }}>
        <SelectTrigger id="delivery-city" className="mt-2 w-full data-[size=default]:h-11" aria-invalid={!!cityError} aria-describedby={cityError ? "delivery-city-error" : undefined}><SelectValue /></SelectTrigger>
        <SelectContent>{cities.map(name => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent>
      </Select>
      <FieldError id="delivery-city-error" message={cityError} />
    </div>}
    <CheckoutField id="delivery-landmark" label={t("landmark")} {...form.register("deliveryAddress.landmark")} />
  </fieldset>;
}
