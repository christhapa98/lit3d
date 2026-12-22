"use client";
import { useTranslations } from "next-intl";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Link } from "@/core/i18n/routing";
import { FieldError } from "@/modules/checkout/components/field-error";
export function PolicyConsent({ accepted, onAccept, missing }: { accepted: boolean; onAccept: (accepted: boolean) => void; missing: boolean }) {
  const t = useTranslations("Commerce");
  return <div>
    <div className="flex items-start gap-3">
      <Checkbox id="accepted-policies" checked={accepted} onCheckedChange={onAccept} aria-invalid={missing} aria-describedby={missing ? "accepted-policies-error" : undefined} />
      <Label htmlFor="accepted-policies" className="text-sm leading-relaxed">{t("acceptPolicies")} <Link href="/support" target="_blank" className="underline">{t("viewPolicies")}</Link></Label>
    </div>
    <FieldError id="accepted-policies-error" message={missing ? t("acceptPoliciesToOrder") : undefined} />
  </div>;
}
