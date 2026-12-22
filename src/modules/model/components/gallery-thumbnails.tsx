"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { CatalogImage } from "@/components/catalog-image";
import { useThumbnailScroll } from "@/modules/model/hooks/use-thumbnail-scroll";

export function GalleryThumbnails({ images, selected, onSelect }: {
  images: string[];
  selected: number;
  onSelect: (src: string) => void;
}) {
  const t = useTranslations("Store");
  const { list, edges, updateEdges } = useThumbnailScroll(selected);
  return (
    <div className="relative min-w-0">
      <div ref={list} onScroll={updateEdges}
        className={cn("scrollbar-none relative flex gap-3 overflow-x-auto p-1 motion-safe:scroll-smooth lg:absolute lg:inset-0 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto",
          edges.start && "mask-l-from-85% lg:mask-l-from-100% lg:mask-t-from-85%",
          edges.end && "mask-r-from-85% lg:mask-r-from-100% lg:mask-b-from-85%")}>
        {images.map((src, index) => (
          <Button key={src} type="button" variant="ghost" onClick={() => onSelect(src)}
            aria-label={t("viewImage", { current: index + 1 })} aria-pressed={selected === index}
            className={cn("relative size-16 shrink-0 overflow-hidden rounded-none p-0 transition-[opacity,box-shadow] duration-200 motion-reduce:transition-none lg:size-20",
              selected === index ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : "opacity-55 hover:opacity-100")}>
            <CatalogImage src={src} alt="" sizes="80px" className="object-cover" />
          </Button>
        ))}
      </div>
    </div>
  );
}
