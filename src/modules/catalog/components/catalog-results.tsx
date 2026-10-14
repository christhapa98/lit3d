import { getCatalog } from "@/core/commerce/catalog-service";
import { SourceState } from "@/components/source-state";
import { CatalogGrid } from "@/modules/catalog/components/catalog-grid";
import { CatalogResultsHeader } from "@/modules/catalog/components/catalog-results-header";

export async function CatalogResults({ keyword, sort }: { keyword: string; sort: string }) {
  const result = await getCatalog(keyword, sort).catch(() => null);
  return <>
    <CatalogResultsHeader total={result?.total} />
    {!result ? <SourceState retryHref={`/shop?q=${encodeURIComponent(keyword)}&sort=${encodeURIComponent(sort)}`} /> : !result.models.length ? <SourceState empty /> : (
      <CatalogGrid initialModels={result.models} total={result.total} keyword={keyword} sort={sort} />
    )}
  </>;
}
