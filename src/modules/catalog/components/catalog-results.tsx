import { getCatalog } from "@/core/commerce/catalog-service";
import { SourceState } from "@/components/source-state";
import { CatalogGrid } from "@/modules/catalog/components/catalog-grid";
import { getCatalogOffers } from "@/modules/catalog/data/get-catalog-offers";

export async function CatalogResults({ keyword, sort }: { keyword: string; sort: string }) {
  // Listings render at once; starting prices stream in per card.
  const result = await getCatalog(keyword, sort, 0, undefined, false).catch(() => null);
  if (!result) return <SourceState retryHref={`/shop?q=${encodeURIComponent(keyword)}&sort=${encodeURIComponent(sort)}`} />;
  if (!result.models.length) return <SourceState empty />;
  return <CatalogGrid initialModels={result.models} offers={getCatalogOffers(result.models.map(model => model.id))} total={result.total} keyword={keyword} sort={sort} />;
}
