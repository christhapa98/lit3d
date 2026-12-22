import "server-only";
import { getModel, getModels } from "@/core/commerce/makerworld";
import { getSettings } from "@/core/commerce/settings";
import { withStudioProfiles } from "@/core/commerce/studio-profiles";
import { estimate } from "@/core/commerce/pricing";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import type { CatalogOffer, ModelDetail } from "@/core/commerce/types";
import { within } from "@/core/lib/within";

export function catalogOffer(model: ModelDetail, settings: BusinessSettings): CatalogOffer {
  const approved = true;
  const offer: CatalogOffer = { approved, configured: true };
  if (!approved) return offer;
  for (const profile of withStudioProfiles(model, settings).profiles) {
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

// A slow detail fetch must not hold the listing page. It keeps running and warms the model cache.
const enrichBudgetMs = Number(process.env.CATALOG_PRICE_BUDGET_MS) || 1500;

/** Starting price for one model, or a price-less offer when details are unavailable. */
export async function modelOffer(id: string, settings: BusinessSettings | null, budgetMs = enrichBudgetMs): Promise<CatalogOffer> {
  const offer: CatalogOffer = { approved: true, configured: settings !== null };
  if (!settings) return offer;
  const detail = await within(getModel(id), budgetMs, null);
  return detail ? catalogOffer(detail, settings) : offer;
}

export async function getCatalog(keyword = "", sort = "score", offset = 0, limit?: number, enrich = true) {
  const [result, settings] = await Promise.all([
    getModels(keyword, sort, offset),
    getSettings().catch(() => null),
  ]);
  const models = limit === undefined ? result.models : result.models.slice(0, limit);
  // Price the first few cards of each page; the rest show listing data only.
  const enriched = await Promise.all(models.map(async (model, index) => ({
    ...model,
    offer: enrich && index < 4 ? await modelOffer(model.id, settings) : { approved: true, configured: settings !== null } satisfies CatalogOffer,
  })));
  return { ...result, models: enriched };
}
