import { z } from "zod";
import { isContactPhone } from "@/core/commerce/contact";
export const salesOfferSchema = z.object({
  sku: z.string().trim().regex(/^[A-Za-z0-9_-]{1,50}$/),
  modelId: z.string().regex(/^\d{1,12}$/), profileId: z.string().regex(/^\d{1,12}$/),
  title: z.string().trim().min(1).max(150), dimensions: z.string().trim().min(1).max(150),
  material: z.string().trim().min(1).max(50), colors: z.array(z.string().trim().min(1).max(50)).min(1).max(20),
  includes: z.string().trim().min(1).max(1000), instructions: z.string().trim().max(2000),
  active: z.boolean(), unitMinor: z.number().int().positive().safe(), leadDays: z.number().int().min(1).max(365),
  licenseReference: z.string().trim().min(1).max(500), licenseExpires: z.iso.date().optional(),
});
export const commerceSettingsSchema = z.object({
  enabled: z.boolean(), pickupCity: z.string().trim().max(100), pickupInstructions: z.string().trim().max(2000),
  supportPhone: z.string().trim().max(30), paymentMethod: z.enum(["cash_pickup", "bank_transfer", "cash_delivery"]),
  paymentInstructions: z.string().trim().max(2000), cancellationPolicy: z.string().trim().max(5000),
  returnsPolicy: z.string().trim().max(5000), privacyPolicy: z.string().trim().max(10000),
  taxRateBps: z.number().int().min(0).max(10000).optional(), taxLabel: z.string().trim().max(100).optional(),
  deliveryCoverage: z.enum(["cities", "nepal"]).optional(),
  deliveryCities: z.array(z.string().trim().min(1).max(100)).max(100).refine(cities => new Set(cities.map(city => city.toLowerCase())).size === cities.length, "Duplicate delivery city").optional(),
  deliveryRateBands: z.array(z.object({ city: z.string().trim().min(1).max(100), maxWeightGrams: z.number().int().positive().max(1000000), feeMinor: z.number().int().nonnegative().safe() })).max(100).refine(rates => new Set(rates.map(rate => `${rate.city.toLowerCase()}:${rate.maxWeightGrams}`)).size === rates.length, "Each city and weight band must be unique").optional(),
  packagingGrams: z.number().int().nonnegative().max(100000).optional(),
  deliveryFeeMinor: z.number().int().nonnegative().safe().optional(),
  deliveryInstructions: z.string().trim().max(2000).optional(),
  maxOrderHours: z.number().positive().max(1000),
  offers: z.array(salesOfferSchema).max(500).refine(offers => new Set(offers.map(offer => offer.sku)).size === offers.length, "Duplicate SKU"),
}).superRefine((settings, context) => {
  if (!settings.enabled) return;
  for (const key of ["pickupCity", "pickupInstructions", "supportPhone", "paymentInstructions", "cancellationPolicy", "returnsPolicy", "privacyPolicy"] as const) {
    if (key === "pickupInstructions" && settings.paymentMethod === "cash_delivery") continue;
    if (!settings[key].trim() || (key === "supportPhone" && !isContactPhone(settings[key]))) context.addIssue({ code: "custom", path: [key], message: "Required before enabling sales" });
  }
  if (settings.paymentMethod === "cash_delivery") {
    if (settings.deliveryCoverage !== "nepal" && !settings.deliveryCities?.length) context.addIssue({ code: "custom", path: ["deliveryCities"], message: "Configure delivery cities" });
    if (settings.deliveryFeeMinor === undefined && !settings.deliveryRateBands?.length) context.addIssue({ code: "custom", path: ["deliveryFeeMinor"], message: "Set a delivery fee, including zero for free delivery" });
    if (!settings.deliveryInstructions?.trim()) context.addIssue({ code: "custom", path: ["deliveryInstructions"], message: "Configure delivery instructions" });
  }
});
export type CommerceSettings = z.infer<typeof commerceSettingsSchema>;
export type SalesOffer = z.infer<typeof salesOfferSchema>;
export function isOfferAvailable(offer: SalesOffer, approvedIds: string[], now = new Date()) {
  return offer.active && approvedIds.includes(offer.modelId) && (!offer.licenseExpires || offer.licenseExpires >= now.toISOString().slice(0, 10));
}

export type PurchaseOffer = Pick<SalesOffer, "sku" | "modelId" | "profileId" | "title" | "material" | "colors">;
