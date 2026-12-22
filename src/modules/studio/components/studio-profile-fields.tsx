"use client";
import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { FieldGuidance } from "@/modules/studio/components/field-guidance";

const fields = [
  { key: "modelId", label: "modelId", guide: "studioModel" },
  { key: "title", label: "studioProfileTitle", guide: "studioTitle" },
  { key: "material", label: "material", guide: "studioMaterial" },
  { key: "printer", label: "studioPrinter", guide: "studioPrinter" },
  { key: "grams", label: "studioGrams", guide: "studioGrams" },
  { key: "hours", label: "studioHours", guide: "studioHours" },
] as const;

export function StudioProfileFields({ form, index }: { form: UseFormReturn<BusinessSettings>; index: number }) {
  const t = useTranslations("Commerce");
  const errors = form.formState.errors.studioProfiles?.[index];
  return <div className="grid gap-4 sm:grid-cols-2">
    {fields.map(({ key, label, guide }) => {
      const id = `studio-profile-${index}-${key}`, numeric = key === "grams" || key === "hours";
      return <div key={key}>
        <Label htmlFor={id}>{t(label)}</Label>
        <Input id={id} type={numeric ? "number" : "text"} min={numeric ? 0 : undefined} step={numeric ? "any" : undefined}
          {...form.register(`studioProfiles.${index}.${key}`, numeric ? { valueAsNumber: true } : {})}
          className="mt-2 h-11" aria-describedby={`${id}-help`} aria-invalid={!!errors?.[key]} />
        <FieldGuidance id={`${id}-help`} guide={guide} error={errors?.[key]} />
      </div>;
    })}
  </div>;
}
