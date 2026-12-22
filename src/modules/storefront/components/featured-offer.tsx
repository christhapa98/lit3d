import { ProductOffer } from "@/components/product-offer";
import { getFeaturedOffer } from "@/modules/storefront/data/get-featured-offer";

export async function FeaturedOffer({ id }: { id: string }) {
  return <ProductOffer offer={await getFeaturedOffer(id)} />;
}
