import { z } from "zod";
import type { ModelDetail, PrintProfile } from "@/core/commerce/types";

/** Print data the studio measured itself, for models whose creator published no usable profile. */
export const studioProfileSchema = z.object({
  // 12 digits starting with 9: valid wherever a source profile ID is, and far above the IDs MakerWorld issues.
  id: z.string().regex(/^9\d{11}$/),
  modelId: z.string().trim().regex(/^\d{1,12}$/),
  title: z.string().trim().min(1).max(150),
  material: z.string().trim().min(1).max(50),
  printer: z.string().trim().max(100),
  grams: z.number().positive().max(100000),
  hours: z.number().min(0.01).max(1000),
});
export const studioProfilesSchema = z.array(studioProfileSchema).max(500)
  .refine(profiles => new Set(profiles.map(profile => profile.id)).size === profiles.length, "Duplicate profile ID");
export type StudioProfile = z.infer<typeof studioProfileSchema>;

export function newStudioProfileId() {
  const [high, low] = crypto.getRandomValues(new Uint32Array(2));
  return `9${String((high * 2 ** 20 + (low >>> 12)) % 1e11).padStart(11, "0")}`;
}

function toPrintProfile(profile: StudioProfile): PrintProfile {
  return {
    id: profile.id, title: profile.title, seconds: Math.round(profile.hours * 3600), grams: profile.grams,
    materials: [profile.material], printers: profile.printer ? [profile.printer] : [], plates: 0, studio: true,
  };
}

/**
 * Adds the studio's own profiles after the creator's. Every price, quote and order check must read profiles
 * through this, so a profile shown to a customer can also be ordered. Unapproved models get none.
 */
export function withStudioProfiles(model: ModelDetail, settings: { approvedModelIds: string[]; studioProfiles?: StudioProfile[] } | null): ModelDetail {
  if (!settings?.studioProfiles?.length || !settings.approvedModelIds.includes(model.id)) return model;
  const own = settings.studioProfiles.filter(profile => profile.modelId === model.id).map(toPrintProfile);
  return own.length ? { ...model, profiles: [...model.profiles, ...own] } : model;
}
