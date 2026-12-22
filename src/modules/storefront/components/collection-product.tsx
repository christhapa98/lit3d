import { CatalogImage } from "@/components/catalog-image";
import { collectionImageSizes } from "@/core/commerce/image-delivery";
import { Box, ArrowUpRight } from "lucide-react";
import { Link } from "@/core/i18n/routing";
import { ProductOffer } from "@/components/product-offer";
import type { ModelSummary } from "@/core/commerce/types";

/** `children` replaces the price area, e.g. a streamed offer. */
export function CollectionProduct({ model, priority = false, children }: { model: ModelSummary; priority?: boolean; children?: React.ReactNode }) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-background transition-colors hover:border-foreground/30 motion-reduce:transition-none">
      <Link prefetch={false} href={`/models/${model.id}`} className="group block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {model.image ? <CatalogImage src={model.image} alt={model.title} priority={priority}
            sizes={collectionImageSizes} className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100" /> : (
            <Box className="absolute inset-0 m-auto size-12 text-muted-foreground/50" strokeWidth={1} />
          )}
        </div>
        <div className="flex items-start justify-between gap-2 px-3 pt-3 md:px-4 md:pt-4">
          <h3 className="line-clamp-2 text-sm font-medium leading-5 group-hover:underline underline-offset-4">{model.title}</h3>
          <ArrowUpRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        </div>
      </Link>
      <div className="mt-2 space-y-3 px-3 pb-3 md:px-4 md:pb-4">{children ?? <ProductOffer offer={model.offer} />}</div>
    </article>
  );
}
