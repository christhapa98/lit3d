import { useTranslations } from "next-intl";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { isContactPhone } from "@/core/commerce/contact";
import { isOfferAvailable } from "@/core/commerce/storefront-settings";
export function LaunchReadiness({ settings }: { settings: BusinessSettings | null }) {
  const t = useTranslations("Commerce"), commerce = settings?.commerce;
  const checks = [
    { key: "checkIdentity", ready: !!settings?.business.name && !!settings.business.email && !/(?:\.example|\.invalid|@example\.com)$/i.test(settings.business.email) && !!settings.business.address },
    { key: "checkFulfillment", ready: !!commerce && isContactPhone(commerce.supportPhone) && !!commerce.paymentInstructions && (commerce.paymentMethod === "cash_delivery" ? (commerce.deliveryCoverage === "nepal" || !!commerce.deliveryCities?.length) && commerce.deliveryFeeMinor !== undefined && !!commerce.deliveryInstructions : !!commerce.pickupInstructions) },
    { key: "checkPolicies", ready: !!commerce?.cancellationPolicy && !!commerce.returnsPolicy && !!commerce.privacyPolicy },
    { key: "checkOrderPricing", ready: !!commerce?.offers.some(offer => isOfferAvailable(offer, settings!.approvedModelIds)) || !!settings && (settings.pricing.minimum > 0 || settings.pricing.materialPerGram > 0 || settings.pricing.machinePerHour > 0 || settings.pricing.setup > 0) },
    { key: "checkEnabled", ready: !!commerce?.enabled },
  ];
  return <section className="rounded-xl border border-border p-5"><h2 className="text-xl font-medium">{t("launchReadiness")}</h2><ul className="mt-4 space-y-3">{checks.map(check => <li key={check.key} className="flex items-center justify-between gap-4 text-sm"><span>{t(check.key)}</span><span className={check.ready ? "font-medium" : "text-muted-foreground"}>{t(check.ready ? "configured" : "missing")}</span></li>)}</ul><p className="mt-4 text-xs leading-relaxed text-muted-foreground">{t("readinessNote")}</p></section>;
}
