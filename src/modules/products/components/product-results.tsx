import { getTranslations } from "next-intl/server";
import { getSalesProducts } from "@/core/commerce/sales-service";
import { SalesProduct } from "@/modules/products/components/sales-product";
import { Link } from "@/core/i18n/routing";
export async function ProductResults({ query, page }: { query: string; page: number }) {
  const t = await getTranslations("Commerce");
  const products = await getSalesProducts(query, (page - 1) * 24).catch(error => error instanceof Error && error.message === "SETUP_REQUIRED" ? [] : null);
  return <>
    {products?.length ? <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-3 min-[120rem]:grid-cols-4">{products.map(product => <SalesProduct key={product.offer.sku} {...product} />)}</div> : <p className="mt-8 rounded-lg border border-border p-6 text-muted-foreground">{t(products === null ? "storeUnavailable" : query ? "noMatchingProducts" : "storeNotOpen")}</p>}
    <nav className="mt-6 flex gap-6" aria-label={t("productPages")}>
      {page > 1 && <Link href={`/products?${new URLSearchParams({ q: query, page: String(page - 1) })}`} className="inline-flex min-h-11 items-center underline">{t("previousProducts")}</Link>}
      {(products?.length || 0) >= 24 && <Link href={`/products?${new URLSearchParams({ q: query, page: String(page + 1) })}`} className="inline-flex min-h-11 items-center underline">{t("nextProducts")}</Link>}
    </nav>
  </>;
}
