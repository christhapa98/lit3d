"use client";

import { useTranslations } from "next-intl";
import { OfferSkeleton } from "@/components/offer-skeleton";
import { ProductOffer } from "@/components/product-offer";
import { useCatalogOffer } from "@/modules/catalog/hooks/use-catalog-offer";
import { useNearViewport } from "@/modules/catalog/hooks/use-near-viewport";

/** Starting price fetched when the card scrolls near the viewport. */
export function LazyOffer({ id }: { id: string }) {
  const t = useTranslations("Store");
  const { ref, near } = useNearViewport<HTMLDivElement>();
  const { data, isPending } = useCatalogOffer(id, near);
  if (isPending) return <div ref={ref}><OfferSkeleton /></div>;
  if (!data || (data.configured && !data.estimate)) {
    return <p className="text-xs text-muted-foreground">{t("priceUnavailable")}</p>;
  }
  return <ProductOffer offer={data} />;
}
