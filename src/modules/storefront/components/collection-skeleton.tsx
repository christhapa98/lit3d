import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductGrid } from "@/modules/storefront/components/product-grid";
import { featuredCount } from "@/modules/storefront/data/featured-count";

const slots = Array.from({ length: featuredCount }, (_, index) => `slot-${index}`);

export function CollectionSkeleton() {
  const t = useTranslations("Store");
  return (
    <div role="status" aria-label={t("loading")}>
      <ProductGrid>
        {slots.map(slot => (
          <div key={slot} aria-hidden="true" className="overflow-hidden rounded-xl border border-border">
            <Skeleton className="aspect-square rounded-none motion-reduce:animate-none" />
            <div className="p-3 md:p-4">
              <Skeleton className="h-5 w-4/5 motion-reduce:animate-none" />
              <Skeleton className="mt-3 h-4 w-3/5 motion-reduce:animate-none" />
            </div>
          </div>
        ))}
      </ProductGrid>
    </div>
  );
}
