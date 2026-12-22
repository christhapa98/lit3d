import { CatalogImage } from "@/components/catalog-image";
import { collectionImageSizes } from "@/core/commerce/image-delivery";
import { Box, ArrowUpRight } from "lucide-react";
import { Link } from "@/core/i18n/routing";
import { ProductOffer } from "@/components/product-offer";
import type { ModelSummary } from "@/core/commerce/types";

/** `children` replaces the price area, e.g. a streamed offer. */
export function CollectionProduct({ model, children }: { model: ModelSummary; children?: React.ReactNode }) {
  return (
    <article className="min-w-0">
      <Link prefetch={false} href={`/models/${model.id}`} className="group block focus-visible:outline-2 focus-visible:outline-ring">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {model.image ? <CatalogImage src={model.image} alt={model.title}
            sizes={collectionImageSizes} className="object-cover" /> : (
            <Box className="absolute inset-0 m-auto size-12 text-muted-foreground/50" strokeWidth={1} />
          )}
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-sm font-medium leading-6 group-hover:underline underline-offset-4">{model.title}</h3>
          <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground" />
        </div>
      </Link>
      <div className="mt-3 space-y-3">{children ?? <ProductOffer offer={model.offer} />}</div>
    </article>
  );
}
