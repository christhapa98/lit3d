"use client";

import Image from "next/image";
import { Box } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { CatalogImage } from "@/components/catalog-image";
import { modelImageSizes } from "@/core/commerce/image-delivery";
import { useModelGallery } from "@/modules/model/hooks/use-model-gallery";
import { GalleryThumbnails } from "@/modules/model/components/gallery-thumbnails";
import { GalleryControls } from "@/components/gallery-controls";
import { Button } from "@/components/ui/button";

export function ModelGallery({ images, title }: { images: string[]; title: string }) {
  const t = useTranslations("Store");
  const gallery = useModelGallery(images);
  return (
    <div className={cn("store-enter grid min-w-0 gap-5", gallery.images.length > 1 && "lg:grid-cols-[88px_minmax(0,1fr)]")}>
      <div className="min-w-0 lg:order-2">
        <div className="relative aspect-[4/3] max-h-[600px] overflow-hidden bg-muted/60 xl:aspect-[3/2]">
          {gallery.image ? (
            gallery.playing ? <Image src={gallery.image} alt={t("imageAlt", { title, current: gallery.index + 1 })}
              fill loading="eager" fetchPriority="high" sizes={modelImageSizes} className="store-image-enter object-contain" /> : (
                <CatalogImage src={gallery.image} alt={t("imageAlt", { title, current: gallery.index + 1 })}
                  key={gallery.image} priority quality={75} sizes={modelImageSizes} className="store-image-enter object-contain" />
              )
          ) : <Box className="absolute inset-0 m-auto size-24 text-muted-foreground/40" strokeWidth={1} />}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-end gap-4">
          {gallery.isGif && <Button type="button" variant="ghost" onClick={gallery.toggleAnimation} aria-pressed={gallery.playing}
            className="mr-auto h-11 rounded-md motion-reduce:transition-none">{t(gallery.playing ? "showStillImage" : "playAnimation")}</Button>}
          {gallery.images.length > 1 && <div className="w-44"><GalleryControls index={gallery.index} count={gallery.images.length} previous={gallery.previous} next={gallery.next} /></div>}
        </div>
      </div>
      {gallery.images.length > 1 && <GalleryThumbnails images={gallery.images} selected={gallery.index} onSelect={gallery.select} />}
    </div>
  );
}
