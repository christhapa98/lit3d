import { Suspense } from "react";
import { SourceState } from "@/components/source-state";
import { OfferSkeleton } from "@/components/offer-skeleton";
import { FeaturedOffer } from "@/modules/storefront/components/featured-offer";
import { CollectionProduct } from "@/modules/storefront/components/collection-product";
import { CollectionSection } from "@/modules/storefront/components/collection-section";
import { ProductGrid } from "@/modules/storefront/components/product-grid";
import { getFeaturedModels } from "@/modules/storefront/data/get-featured-models";

export async function FeaturedCollection() {
  const models = await getFeaturedModels();
  return (
    <CollectionSection>
      {models === null ? <SourceState /> : models.length === 0 ? <SourceState empty /> : (
        <ProductGrid>
          {models.map((model, index) => (
            <CollectionProduct key={model.id} model={model} priority={index < 4}>
              <Suspense fallback={<OfferSkeleton />}><FeaturedOffer id={model.id} /></Suspense>
            </CollectionProduct>
          ))}
        </ProductGrid>
      )}
    </CollectionSection>
  );
}
