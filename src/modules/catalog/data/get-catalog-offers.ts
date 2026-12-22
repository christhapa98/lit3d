import "server-only";
import { getSettings } from "@/core/commerce/settings";
import { modelOffer } from "@/core/commerce/catalog-service";
import type { CatalogOffer } from "@/core/commerce/types";

/** How many cards on the first page get a streamed starting price. */
export const streamedOfferCount = 8;

// Streamed after the grid paints, so it can wait as long as the storefront's featured offers.
const offerBudgetMs = 6000;

/** Starting-price promises keyed by model id. Never reject: a failed lookup resolves to a price-less offer. */
export function getCatalogOffers(ids: string[]): Record<string, Promise<CatalogOffer>> {
  const settings = getSettings().catch(() => null);
  return Object.fromEntries(ids.slice(0, streamedOfferCount).map(id => [id, settings.then(value => modelOffer(id, value, offerBudgetMs))]));
}
