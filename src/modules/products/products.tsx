import { PageHeading } from "@/components/page-heading";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { StoreShell } from "@/components/store-shell";
import { ProductResults } from "@/modules/products/components/product-results";
import { ProductSearch } from "@/modules/products/components/product-search";
import { Link } from "@/core/i18n/routing";
export async function Products({ query = "", page = 1 }: { query?: string; page?: number }) {
  const t = await getTranslations("Commerce");
  return <StoreShell><section className="app-gutter w-full py-12">
    <PageHeading title={t("products")}>{t("productsIntro")}</PageHeading>
    <ProductSearch query={query} />
    <Suspense key={`${query}:${page}`} fallback={<p role="status" className="mt-8 text-muted-foreground">{t("loadingProducts")}</p>}><ProductResults query={query} page={page} /></Suspense>
    <Link href="/support" className="mt-6 inline-flex min-h-11 items-center underline underline-offset-4">{t("support")}</Link>
  </section></StoreShell>;
}
