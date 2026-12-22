import "server-only";
import { getSettings } from "@/core/commerce/settings";
import { getModel } from "@/core/commerce/makerworld";
import { withStudioProfiles } from "@/core/commerce/studio-profiles";
import { isOfferAvailable } from "@/core/commerce/storefront-settings";
import { mapLimit } from "@/core/lib/map-limit";
export async function getSalesProducts(query = "", offset = 0) {
  const settings = await getSettings();
  const commerce = settings.commerce;
  if (!commerce?.enabled) return [];
  const needle = query.trim().slice(0, 120).toLowerCase();
  const offers = commerce.offers.filter(offer => isOfferAvailable(offer, settings.approvedModelIds) && (!needle || `${offer.title} ${offer.sku} ${offer.material} ${offer.colors.join(" ")}`.toLowerCase().includes(needle))).slice(Math.max(0, offset), Math.max(0, offset) + 24);
  const models = new Map<string, Awaited<ReturnType<typeof getModel>>>();
  await mapLimit([...new Set(offers.map(offer => offer.modelId))], 6, async id => {
    const model = await getModel(id).catch(() => null);
    if (model) models.set(id, withStudioProfiles(model, settings));
  });
  return offers.flatMap(offer => { const model = models.get(offer.modelId); return model?.profiles.some(profile => profile.id === offer.profileId && profile.seconds > 0 && profile.grams > 0 && profile.materials.includes(offer.material)) ? [{ offer, model }] : []; });
}
