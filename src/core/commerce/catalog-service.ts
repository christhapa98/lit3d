import "server-only";
import { getModel, getModels } from "@/core/commerce/makerworld";
import { getSettings } from "@/core/commerce/settings";
import { estimate } from "@/core/commerce/pricing";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import type { CatalogOffer, ModelDetail } from "@/core/commerce/types";

export function catalogOffer(model: ModelDetail, settings: BusinessSettings): CatalogOffer {
  const approved = true;
  const offer: CatalogOffer = { approved, configured: true };
  if (!approved) return offer;
  for (const profile of model.profiles) {
    try {
      const price = estimate(profile, 1, settings.pricing);
      if (!offer.estimate || price.unitMinor < offer.estimate.unitMinor) {
        offer.estimate = {
          unitMinor: price.unitMinor,
          materials: profile.materials,
          printHours: price.printHours,
          leadDays: settings.pricing.leadDays,
        };
      }
    } catch {
      // Invalid source estimates cannot support a starting price.
    }
  }
  return offer;
}

export async function getCatalog(keyword = "", sort = "score", offset = 0, limit?: number) {
  const [result, settings] = await Promise.all([
    getModels(keyword, sort, offset),
    getSettings().catch(() => null),
  ]);
  const models = limit === undefined ? result.models : result.models.slice(0, limit);
  const enriched = [];
  // Bound profile enrichment requests for default-orderable models.
  for (let index = 0; index < models.length; index += 4) {
    const batch = await Promise.all(models.slice(index, index + 4).map(async model => {
      const approved = true;
      let offer: CatalogOffer = { approved, configured: settings !== null };
      if (approved && settings && index < 4) {
        const detail = await getModel(model.id).catch(() => null);
        if (detail) offer = catalogOffer(detail, settings);
      }
      return { ...model, offer };
    }));
    enriched.push(...batch);
  }
  return { ...result, models: enriched };
}
