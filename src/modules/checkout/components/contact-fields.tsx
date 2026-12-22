"use client";
import { useTranslations } from "next-intl";
import { useFormState, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import type { customerSchema } from "@/core/commerce/order-schema";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckoutField } from "@/modules/checkout/components/checkout-field";
import { PreviousDetailsOption } from "@/modules/checkout/components/previous-details-option";
import { ProfileDetailsOption } from "@/modules/checkout/components/profile-details-option";
const fields = [{ key: "name", type: "text", auto: "name" }, { key: "email", type: "email", auto: "email" }, { key: "phone", type: "tel", auto: "tel" }] as const;
export function ContactFields({ form }: { form: UseFormReturn<z.infer<typeof customerSchema>> }) {
  const t = useTranslations("Store"), checkout = useTranslations("Checkout"), { errors } = useFormState({ control: form.control });
  return <fieldset className="grid gap-5 border-t border-border py-6 sm:grid-cols-2 [&>div:last-child]:sm:col-span-2">
    <legend className="mb-2 pr-4 font-medium">{t("customerDetails")}</legend>
    <ProfileDetailsOption form={form} />
    <PreviousDetailsOption form={form} />
    {fields.map(field => <CheckoutField key={field.key} id={field.key} type={field.type} autoComplete={field.auto} label={t(field.key)} error={errors[field.key] && checkout(`invalid_${field.key}`)} {...form.register(field.key)} />)}
    <div>
      <Label htmlFor="notes">{t("notes")}</Label>
      <Textarea id="notes" maxLength={500} {...form.register("notes")} className="mt-2" />
    </div>
  </fieldset>;
}
