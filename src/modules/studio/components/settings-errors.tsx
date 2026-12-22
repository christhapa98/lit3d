import { useTranslations } from "next-intl";
import type { FieldErrors } from "react-hook-form";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { Button } from "@/components/ui/button";
import type { SetupSection } from "@/modules/studio/components/setup-navigation";
export function SettingsErrors({ errors, onSection }: { errors: FieldErrors<BusinessSettings>; onSection: (section: SetupSection) => void }) {
  const help = useTranslations("AdminHelp");
  const t = useTranslations("Store"), commerce = useTranslations("Commerce"), admin = useTranslations("Admin");
  const fields = [
    ...Object.keys(errors.business || {}).map(key => ({ key: `business.${key}`, label: t(`business_${key}`), section: "business" as SetupSection })),
    ...Object.keys(errors.pricing || {}).map(key => ({ key: `pricing.${key}`, label: t(`rate_${key}`), section: "pricing" as SetupSection })),
    ...Object.keys(errors.commerce || {}).filter(key => !["root", "ref", "type", "message"].includes(key)).map(key => ({ key: `commerce.${key}`, label: commerce(key === "offers" ? "sellableOffers" : key === "enabled" ? "enableSales" : key), section: (key === "offers" ? "products" : key.endsWith("Policy") ? "policies" : ["taxRateBps", "taxLabel", "maxOrderHours"].includes(key) ? "pricing" : key === "enabled" ? "launch" : "delivery") as SetupSection })),
    ...(errors.studioProfiles ? [{ key: "studioProfiles", label: commerce("studioProfiles"), section: "products" as SetupSection }] : []),
    ...(errors.approvedModelIds ? [{ key: "approved", label: t("approvedModels"), section: "products" as SetupSection }] : []),
  ];
  if (!Object.keys(errors).length) return null;
  return <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4"><p className="text-sm font-medium">{help("summary")}</p><p className="mt-2 text-xs text-muted-foreground">{admin("validationHelp")}</p><ul className="mt-3 flex flex-wrap gap-2">{fields.map(field => <li key={field.key}><Button type="button" variant="outline" onClick={() => onSection(field.section)}>{field.label}</Button></li>)}</ul></div>;
}
