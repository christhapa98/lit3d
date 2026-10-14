import { PageHeading } from "@/components/page-heading";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { StoreShell } from "@/components/store-shell";
import { SearchForm } from "@/modules/catalog/components/search-form";
import { QuickTags } from "@/modules/catalog/components/quick-tags";
import { CatalogResults } from "@/modules/catalog/components/catalog-results";
import { CatalogPending } from "@/modules/catalog/components/catalog-pending";

export async function Catalog({ keyword = "", sort = "score" }: { keyword?: string; sort?: string }) {
  const t = await getTranslations("Store");
  return (
    <StoreShell>
      <section className="app-gutter w-full py-12">
        <p className="mb-4 font-mono text-xs text-muted-foreground">{t("catalogLabel")}</p>
        <PageHeading title={t("catalogTitle")}>{t("catalogText")}</PageHeading>
        <div className="mt-6 border-b border-border bg-background py-4 lg:sticky lg:top-18 lg:z-20">
          <SearchForm keyword={keyword} sort={sort} />
          <QuickTags currentKeyword={keyword} sort={sort} />
        </div>
        <Suspense key={`${keyword}:${sort}`} fallback={<CatalogPending />}>
          <CatalogResults keyword={keyword} sort={sort} />
        </Suspense>
      </section>
    </StoreShell>
  );
}
