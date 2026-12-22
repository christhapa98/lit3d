import { z } from "zod";
import { commerceSettingsSchema } from "@/core/commerce/storefront-settings";
import { pricingSchema } from "@/core/commerce/pricing";
import { studioProfilesSchema } from "@/core/commerce/studio-profiles";
export const settingsSchema = z.object({ pricing: pricingSchema, business: z.object({ name: z.string().trim().min(1).max(100), address: z.string().trim().min(1).max(500), email: z.email(), taxId: z.string().max(100).optional() }), commerce: commerceSettingsSchema.optional(), studioProfiles: studioProfilesSchema.optional(), approvedModelIds: z.array(z.string().regex(/^\d{1,12}$/)).max(10000) }).superRefine((settings, context) => {
  settings.studioProfiles?.forEach((profile, index) => {
    if (!settings.approvedModelIds.includes(profile.modelId)) context.addIssue({ code: "custom", path: ["studioProfiles", index, "modelId"], message: "Approve this model before adding a print profile" });
  });
  if (settings.commerce?.enabled && !settings.commerce.offers.some(offer => offer.active) && ![settings.pricing.materialPerGram, settings.pricing.machinePerHour, settings.pricing.setup, settings.pricing.minimum].some(rate => rate > 0)) context.addIssue({ code: "custom", path: ["pricing", "minimum"], message: "Configure a positive printing rate or minimum before enabling sales" });
  if (settings.commerce?.enabled && /(?:\.example|\.invalid|@example\.com)$/i.test(settings.business.email)) context.addIssue({ code: "custom", path: ["business", "email"], message: "Replace the placeholder business email before enabling sales" });
});
export type BusinessSettings = z.infer<typeof settingsSchema>;
