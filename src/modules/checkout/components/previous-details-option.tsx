"use client";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import type { customerSchema } from "@/core/commerce/order-schema";
import { usePreviousCustomerDetails } from "@/core/hooks/use-previous-customer-details";
import { Button } from "@/components/ui/button";
export function PreviousDetailsOption({ form }: { form: UseFormReturn<z.infer<typeof customerSchema>> }) {
  const [selected, setSelected] = useState("0");
  const t = useTranslations("CustomerFlow"), previous = usePreviousCustomerDetails();
  if (!previous.data?.length) return null;
  function fill() {
    const customer = previous.data?.[Number(selected)]; if (!customer) return;
    for (const key of ["name", "email", "phone"] as const) form.setValue(key, customer[key], { shouldDirty: true, shouldValidate: true });
    if (customer.deliveryAddress) form.setValue("deliveryAddress", customer.deliveryAddress, { shouldDirty: true, shouldValidate: true });
  }
  return <div className="space-y-2">{previous.data.length > 1 && <><Label htmlFor="previous-address">{t("previousAddresses")}</Label><Select value={selected} onValueChange={value => { if (value) setSelected(value); }}><SelectTrigger id="previous-address" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{previous.data.slice(0, 5).map((customer, index) => <SelectItem key={JSON.stringify(customer.deliveryAddress || customer.email)} value={String(index)}>{[customer.deliveryAddress?.street, customer.deliveryAddress?.city, customer.name].filter(Boolean).join(" · ")}</SelectItem>)}</SelectContent></Select></>}<Button type="button" variant="outline" onClick={fill} className="h-11">{t("usePrevious")}</Button><p className="text-xs text-muted-foreground">{t("previousNote")}</p></div>;
}
