import { getCatalog } from "@/core/commerce/catalog-service";
import { SourceState } from "@/components/source-state";
import { CatalogGrid } from "@/modules/catalog/components/catalog-grid";
import { getCatalogOffers } from "@/modules/catalog/data/get-catalog-offers";
import { CatalogResultsHeader } from "@/modules/catalog/components/catalog-results-header";

export async function CatalogResults({ keyword, sort }: { keyword: string; sort: string }) {
  // Listings render at once; starting prices stream in per card.
  const result = await getCatalog(keyword, sort, 0, undefined, false).catch(() => null);
  return <>
    <CatalogResultsHeader total={result?.total} />
    {!result ? <SourceState retryHref={`/shop?q=${encodeURIComponent(keyword)}&sort=${encodeURIComponent(sort)}`} /> : !result.models.length ? <SourceState empty /> : (
      <CatalogGrid initialModels={result.models} offers={getCatalogOffers(result.models.map(model => model.id))} total={result.total} keyword={keyword} sort={sort} />
    )}
  </>;
}
