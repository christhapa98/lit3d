import { z } from "zod";
import { commerceSettingsSchema } from "@/core/commerce/storefront-settings";
import { pricingSchema } from "@/core/commerce/pricing";
export const settingsSchema = z.object({ pricing: pricingSchema, business: z.object({ name: z.string().trim().min(1).max(100), address: z.string().trim().min(1).max(500), email: z.email(), taxId: z.string().max(100).optional() }), commerce: commerceSettingsSchema.optional(), approvedModelIds: z.array(z.string().regex(/^\d{1,12}$/)).max(10000) }).superRefine((settings, context) => {
  if (settings.commerce?.enabled && !settings.commerce.offers.some(offer => offer.active) && ![settings.pricing.materialPerGram, settings.pricing.machinePerHour, settings.pricing.setup, settings.pricing.minimum].some(rate => rate > 0)) context.addIssue({ code: "custom", path: ["pricing", "minimum"], message: "Configure a positive printing rate or minimum before enabling sales" });
  if (settings.commerce?.enabled && /(?:\.example|\.invalid|@example\.com)$/i.test(settings.business.email)) context.addIssue({ code: "custom", path: ["business", "email"], message: "Replace the placeholder business email before enabling sales" });
});
export type BusinessSettings = z.infer<typeof settingsSchema>;
