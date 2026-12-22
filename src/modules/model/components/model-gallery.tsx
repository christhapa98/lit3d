"use client";

import { Box, Maximize2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { modelImageSizes } from "@/core/commerce/image-delivery";
import { useModelGallery } from "@/modules/model/hooks/use-model-gallery";
import { useSwipe } from "@/modules/model/hooks/use-swipe";
import { GalleryImage } from "@/modules/model/components/gallery-image";
import { GalleryLightbox } from "@/modules/model/components/gallery-lightbox";
import { GalleryThumbnails } from "@/modules/model/components/gallery-thumbnails";
import { GalleryControls } from "@/components/gallery-controls";
import { Button } from "@/components/ui/button";

export function ModelGallery({ images, title }: { images: string[]; title: string }) {
  const t = useTranslations("Store");
  const gallery = useModelGallery(images);
  const swipe = useSwipe(gallery.previous, gallery.next);
  const multiple = gallery.images.length > 1;
  const alt = t("imageAlt", { title, current: gallery.index + 1 });
  return (
    <div onKeyDown={gallery.navigate} className={cn("store-enter grid min-w-0 gap-5", multiple && "lg:grid-cols-[88px_minmax(0,1fr)]")}>
      <div {...swipe} className="relative aspect-[4/3] max-h-[600px] min-w-0 overflow-hidden bg-muted/60 lg:order-2 xl:aspect-[3/2]">
        {gallery.image ? <>
          <GalleryImage src={gallery.image} alt={alt} sizes={modelImageSizes} playing={gallery.playing} />
          <Button type="button" variant="ghost" onClick={gallery.enlarge} aria-label={t("enlargeImage")}
            className="absolute inset-0 h-full w-full cursor-zoom-in items-start justify-end rounded-none p-3 hover:bg-transparent focus-visible:ring-inset active:translate-y-0 dark:hover:bg-transparent">
            <span className="grid size-11 place-items-center rounded-md bg-background"><Maximize2 aria-hidden="true" /></span>
          </Button>
        </> : <Box className="absolute inset-0 m-auto size-24 text-muted-foreground/40" strokeWidth={1} />}
        {gallery.isGif && <Button type="button" variant="outline" onClick={gallery.toggleAnimation} aria-pressed={gallery.playing}
          className="absolute bottom-3 left-3 h-11 rounded-md motion-reduce:transition-none">{t(gallery.playing ? "showStillImage" : "playAnimation")}</Button>}
        {multiple && <div className="absolute right-3 bottom-3 w-40 rounded-md bg-background">
          <GalleryControls index={gallery.index} count={gallery.images.length} previous={gallery.previous} next={gallery.next} />
        </div>}
      </div>
      {multiple && <GalleryThumbnails images={gallery.images} selected={gallery.index} onSelect={gallery.select} />}
      {gallery.image && <GalleryLightbox gallery={gallery} title={title}>
        <GalleryImage src={gallery.image} alt={alt} sizes="100vw" playing={gallery.playing} />
      </GalleryLightbox>}
    </div>
  );
}
