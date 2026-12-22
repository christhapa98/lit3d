import { settingsSchema, type BusinessSettings } from "@/core/commerce/settings-schema";
import { isOfferAvailable } from "@/core/commerce/storefront-settings";
export function salesReadiness(settings: BusinessSettings) {
  const result = settingsSchema.safeParse({ ...settings, commerce: { ...settings.commerce, enabled: true } });
  const issues = result.success ? [] : result.error.issues;
  const commerce = settings.commerce;
  const productReady = !(commerce?.offers || []).some(offer => offer.active && !isOfferAvailable(offer, settings.approvedModelIds));
  const checks = [
    { key: "checkIdentity", section: "business", ready: !issues.some(i => i.path[0] === "business") },
    { key: "checkFulfillment", section: "delivery", ready: !!commerce && !issues.some(i => i.path[0] === "commerce" && !["cancellationPolicy", "returnsPolicy", "privacyPolicy", "offers", "maxOrderHours", "taxRateBps", "taxLabel"].includes(String(i.path[1]))) },
    { key: "checkPolicies", section: "policies", ready: !!commerce && !issues.some(i => ["cancellationPolicy", "returnsPolicy", "privacyPolicy"].includes(String(i.path[1]))) },
    { key: "checkOrderPricing", section: "pricing", ready: !issues.some(i => i.path[0] === "pricing" || ["maxOrderHours", "taxRateBps", "taxLabel"].includes(String(i.path[1]))) && ((settings.pricing.minimum > 0 || settings.pricing.materialPerGram > 0 || settings.pricing.machinePerHour > 0 || settings.pricing.setup > 0) || !!commerce?.offers.some(offer => isOfferAvailable(offer, settings.approvedModelIds))) },
    { key: "checkOptionalOffers", section: "products", ready: productReady && !issues.some(i => i.path[0] === "approvedModelIds" || i.path[0] === "studioProfiles" || i.path[1] === "offers") },
  ] as const;
  return { checks, ready: result.success && checks.every(check => check.ready) };
}
