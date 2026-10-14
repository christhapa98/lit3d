"use client";

import { CatalogImage } from "@/components/catalog-image";
import { productImageSizes } from "@/core/commerce/image-delivery";
import { Box } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/core/i18n/routing";
import { useImageGallery } from "@/core/hooks/use-image-gallery";
import { GalleryControls } from "@/components/gallery-controls";

export function ProductGallery({ images, title, href, priority }: {
  images: string[];
  title: string;
  href: string;
  priority: boolean;
}) {
  const t = useTranslations("Store");
  const gallery = useImageGallery(images);
  return (
    <div>
      <Link prefetch={false} href={href} aria-label={title} className="group/gallery relative block aspect-square overflow-hidden bg-muted focus-visible:outline-2 focus-visible:outline-ring">
        {gallery.image ? (
          <CatalogImage src={gallery.image} alt={t("imageAlt", { title, current: gallery.index + 1 })}
            priority={priority} sizes={productImageSizes}
            key={gallery.image} className="store-image-enter object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover/gallery:scale-[1.025] motion-safe:group-focus-visible/gallery:scale-[1.025]" />
        ) : <Box className="absolute inset-0 m-auto size-16 text-muted-foreground/40" strokeWidth={1} />}
      </Link>
      <div className="mt-3 h-11">
        {images.length > 1 && (
          <GalleryControls index={gallery.index} count={images.length} previous={gallery.previous} next={gallery.next} />
        )}
      </div>
    </div>
  );
}
