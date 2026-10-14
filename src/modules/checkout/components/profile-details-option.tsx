"use client";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import type { customerSchema } from "@/core/commerce/order-schema";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useProfileDetails } from "@/modules/checkout/hooks/use-profile-details";
export function ProfileDetailsOption({ form }: { form: UseFormReturn<z.infer<typeof customerSchema>> }) {
  const t = useTranslations("Store");
  const profile = useProfileDetails(form);
  return <div className="space-y-2">
    <div className="flex items-center gap-3">
      <Checkbox id="use-profile-details" checked={profile.checked} onCheckedChange={profile.toggle} disabled={!profile.available} aria-describedby="profile-details-help" />
      <Label htmlFor="use-profile-details">{t("useProfileDetails")}</Label>
    </div>
    <p id="profile-details-help" className="text-xs leading-relaxed text-muted-foreground">{t("profileDetailsHelp")}</p>
  </div>;
}
