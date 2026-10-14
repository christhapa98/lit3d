import type { CommerceSettings } from "@/core/commerce/storefront-settings";
export function deliveryRate(settings: CommerceSettings, weightGrams: number, city?: string) {
  if (!settings.deliveryRateBands?.length) return { feeMinor: settings.deliveryFeeMinor, pending: settings.deliveryFeeMinor === undefined };
  if (!city?.trim()) return { feeMinor: undefined, pending: true };
  const normalized = city.trim().toLowerCase();
  const specific = settings.deliveryRateBands.filter(rate => rate.city.toLowerCase() === normalized);
  const rates = specific.length ? specific : settings.deliveryRateBands.filter(rate => rate.city === "*");
  const rate = rates.filter(rate => weightGrams <= rate.maxWeightGrams).sort((a, b) => a.maxWeightGrams - b.maxWeightGrams)[0];
  if (!rate) throw new Error("DELIVERY_UNAVAILABLE");
  return { feeMinor: rate.feeMinor, pending: false };
}
