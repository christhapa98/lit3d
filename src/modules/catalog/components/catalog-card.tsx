"use client";

import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { OfferSkeleton } from "@/components/offer-skeleton";
import { StreamedOffer } from "@/modules/catalog/components/streamed-offer";
import type { CatalogOffer, ModelSummary } from "@/core/commerce/types";

export function CatalogCard({ model, priority, offer }: { model: ModelSummary; priority: boolean; offer?: Promise<CatalogOffer> }) {
  if (!offer) return <ProductCard model={model} priority={priority} />;
  return (
    <ProductCard model={model} priority={priority}>
      <Suspense fallback={<OfferSkeleton />}><StreamedOffer offer={offer} /></Suspense>
    </ProductCard>
  );
}
