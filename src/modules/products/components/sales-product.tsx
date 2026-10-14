import { Suspense } from "react";
import { productStructuredData } from "@/modules/products/data/product-structured-data";
import { getLocale, getTranslations } from "next-intl/server";
import { CatalogImage } from "@/components/catalog-image";
import { Link } from "@/core/i18n/routing";
import { money } from "@/core/commerce/pricing";
import type { ModelDetail } from "@/core/commerce/types";
import type { SalesOffer } from "@/core/commerce/storefront-settings";
import { ProductReviews } from "@/modules/products/components/product-reviews";
import { ProductPurchase } from "@/modules/products/components/product-purchase";
export async function SalesProduct({ offer, model }: { offer: SalesOffer; model: ModelDetail }) {
  const t = await getTranslations("Commerce"), locale = await getLocale();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  return <article id={`product-${offer.sku}`} className="flex min-w-0 scroll-mt-24 flex-col">
    {appUrl && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productStructuredData(offer, model.image, `${appUrl}/${locale}/products#product-${offer.sku}`) }} />}
    {model.image && <div className="relative aspect-[4/3] overflow-hidden bg-muted"><CatalogImage src={model.image} alt={offer.title} sizes="(min-width: 1920px) 24vw, (min-width: 1280px) 31vw, (min-width: 640px) 46vw, 90vw" className="object-contain" /></div>}
    <h2 className="mt-5 text-xl font-semibold tracking-tight">{offer.title}</h2>
    <p className="mt-2 text-lg font-semibold">{money(offer.unitMinor, locale)}</p>
    <dl className="mt-4 space-y-2 text-sm text-muted-foreground">
      <div><dt className="inline font-medium text-foreground">{t("material")}: </dt><dd className="inline">{offer.material}</dd></div>
      <div><dt className="inline font-medium text-foreground">{t("dimensions")}: </dt><dd className="inline">{offer.dimensions}</dd></div>
      <div><dt className="inline font-medium text-foreground">{t("includes")}: </dt><dd className="inline">{offer.includes}</dd></div>
    </dl>
    {offer.instructions && <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{offer.instructions}</p>}
    <p className="mt-3 text-xs text-muted-foreground">{t("productionDays", { count: offer.leadDays })}</p>
    <p className="mt-2 font-mono text-xs text-muted-foreground">{offer.sku}</p>
    <ProductPurchase offer={{ sku: offer.sku, modelId: offer.modelId, profileId: offer.profileId, title: offer.title, material: offer.material, colors: offer.colors }} image={model.image} />
    <Link href={`/models/${model.id}`} className="mt-3 inline-flex min-h-11 items-center text-sm underline underline-offset-4">{t("modelDetails")}</Link>
    <Suspense fallback={null}><ProductReviews sku={offer.sku} /></Suspense>
  </article>;
}
