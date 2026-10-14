"use client";
import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import type { UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import type { customerSchema } from "@/core/commerce/order-schema";
export function useProfileDetails(form: UseFormReturn<z.infer<typeof customerSchema>>) {
  const { user, isLoaded } = useUser();
  const [checked, setChecked] = useState(false);
  function toggle(value: boolean) {
    if (value && (!isLoaded || !user)) return;
    setChecked(value);
    if (!value || !user) return;
    const details = {
      name: user.fullName || [user.firstName, user.lastName].filter(Boolean).join(" "),
      email: user.primaryEmailAddress?.emailAddress,
      phone: user.primaryPhoneNumber?.phoneNumber,
    };
    for (const field of ["name", "email", "phone"] as const) {
      if (details[field]) form.setValue(field, details[field], { shouldValidate: true, shouldDirty: true });
    }
  }
  return { checked, toggle, available: isLoaded && !!user };
}
