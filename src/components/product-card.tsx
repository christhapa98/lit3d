import type { ReactNode } from "react";
import { Link } from "@/core/i18n/routing";
import type { ModelSummary } from "@/core/commerce/types";
import { ProductGallery } from "@/components/product-gallery";
import { ProductOffer } from "@/components/product-offer";

/** `children` replaces the inline offer, e.g. with a streamed price. */
export function ProductCard({ model, priority = false, children }: { model: ModelSummary; priority?: boolean; children?: ReactNode }) {
  const images = [...new Set(model.images?.length ? model.images : model.image ? [model.image] : [])];
  const href = `/models/${model.id}`;
  return (
    <article className="store-enter flex flex-col [content-visibility:auto] [contain-intrinsic-size:auto_480px] min-w-0">
      <ProductGallery images={images} title={model.title} href={href} priority={priority} />
      <div className="mt-4 flex flex-1 flex-col gap-3">
        <Link prefetch={false} href={href} className="rounded-md hover:underline focus-visible:outline-2 focus-visible:outline-ring">
          <h3 className="min-h-10 line-clamp-2 text-sm font-semibold tracking-tight">{model.title}</h3>
        </Link>
        {children ?? <ProductOffer offer={model.offer} />}
      </div>
    </article>
  );
}
