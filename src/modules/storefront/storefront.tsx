import { Suspense } from "react";
import { StoreHero } from "@/modules/storefront/components/store-hero";
import { CollectionNavigation } from "@/modules/storefront/components/collection-navigation";
import { FeaturedCollection } from "@/modules/storefront/components/featured-collection";
import { CollectionSection } from "@/modules/storefront/components/collection-section";
import { CollectionSkeleton } from "@/modules/storefront/components/collection-skeleton";
import { ProcessSection } from "@/modules/storefront/components/process-section";
import { OrderingFaq } from "@/modules/storefront/components/ordering-faq";

export function Storefront() {
  return (
    <>
      <StoreHero />
      <CollectionNavigation />
      <Suspense fallback={<CollectionSection><CollectionSkeleton /></CollectionSection>}>
        <FeaturedCollection />
      </Suspense>
      <ProcessSection />
      <OrderingFaq />
    </>
  );
}
