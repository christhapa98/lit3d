"use client";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { newStudioProfileId } from "@/core/commerce/studio-profiles";
import { StudioProfileFields } from "@/modules/studio/components/studio-profile-fields";

export function StudioProfileSettings({ form }: { form: UseFormReturn<BusinessSettings> }) {
  const t = useTranslations("Commerce");
  const profiles = useFieldArray({ control: form.control, name: "studioProfiles", keyName: "fieldKey" });
  function add() { profiles.append({ id: newStudioProfileId(), modelId: "", title: "", material: "PLA", printer: "", grams: NaN, hours: NaN }); }
  return <section className="space-y-5 border-t border-border pt-6">
    <h3 className="text-lg font-semibold">{t("studioProfiles")}</h3>
    <p className="text-sm text-muted-foreground">{t("studioProfilesNote")}</p>
    {profiles.fields.map((field, index) => <fieldset key={field.fieldKey} className="rounded-lg border border-border p-4">
      <legend className="px-2 text-sm font-medium">{t("studioProfileNumber", { count: index + 1 })}</legend>
      <StudioProfileFields form={form} index={index} />
      <p className="mt-4 text-xs text-muted-foreground">{t("studioProfileId", { id: field.id })}</p>
      <Button type="button" variant="destructive" onClick={() => profiles.remove(index)} className="mt-4 h-11">{t("removeStudioProfile")}</Button>
    </fieldset>)}
    <Button type="button" variant="outline" onClick={add} className="h-11">{t("addStudioProfile")}</Button>
  </section>;
}
