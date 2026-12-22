import { useTranslations } from "next-intl";
import type { FieldError } from "react-hook-form";
export function FieldGuidance({ id, guide, error }: { id: string; guide: string; error?: FieldError }) {
  const t = useTranslations("AdminHelp");
  return <div id={id} className="mt-2 space-y-1 text-xs leading-relaxed">
    <p className="text-muted-foreground">{t(guide)}</p>
    {error && <p role="alert" className="text-destructive">{t(guide === "email" ? "emailError" : guide === "phone" ? "phoneError" : guide === "priceMinor" || guide === "deliveryFee" || guide === "rates" || guide === "studioGrams" || guide === "studioHours" ? "numberError" : guide === "identifiers" ? "identifierError" : guide === "studioModel" ? "studioModelError" : "fieldError")}</p>}
  </div>;
}
