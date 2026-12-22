"use client";

import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { OfferSkeleton } from "@/components/offer-skeleton";
import { LazyOffer } from "@/modules/catalog/components/lazy-offer";
import { StreamedOffer } from "@/modules/catalog/components/streamed-offer";
import type { CatalogOffer, ModelSummary } from "@/core/commerce/types";

export function CatalogCard({ model, priority, offer }: { model: ModelSummary; priority: boolean; offer?: Promise<CatalogOffer> }) {
  if (!offer) {
    const needsPrice = model.offer?.configured && !model.offer.estimate;
    return <ProductCard model={model} priority={priority}>{needsPrice ? <LazyOffer id={model.id} /> : undefined}</ProductCard>;
  }
  return (
    <ProductCard model={model} priority={priority}>
      <Suspense fallback={<OfferSkeleton />}><StreamedOffer id={model.id} offer={offer} /></Suspense>
    </ProductCard>
  );
}
