"use client";
import { useUser } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import type { customerSchema } from "@/core/commerce/order-schema";
import { readAddresses } from "@/core/account/address-book";
import { Button } from "@/components/ui/button";
import { Link } from "@/core/i18n/routing";
export function SavedAddressOption({ form }: { form: UseFormReturn<z.infer<typeof customerSchema>> }) {
  const { user } = useUser(), t = useTranslations("Account");
  const addresses = readAddresses(user?.unsafeMetadata?.deliveryAddresses).sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
  if (!addresses.length) return null;
  return <section className="space-y-3"><h3 className="font-medium">{t("chooseAddress")}</h3><div className="flex flex-wrap gap-2">{addresses.map(address => <Button key={address.id} type="button" variant="outline" onClick={() => { const { street, city, district, landmark, country } = address; form.setValue("deliveryAddress", { street, city, district, landmark, country }, { shouldValidate: true, shouldDirty: true }); form.setValue("name", address.name, { shouldValidate: true, shouldDirty: true }); form.setValue("phone", address.phone, { shouldValidate: true, shouldDirty: true }); }}>{address.label}{address.isDefault && ` · ${t("default")}`}</Button>)}</div><Link href="/account#addresses" className="inline-flex min-h-11 items-center text-sm underline">{t("manageAddresses")}</Link></section>;
}
