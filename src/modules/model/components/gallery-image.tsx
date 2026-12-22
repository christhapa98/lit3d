"use client";

import Image from "next/image";
import { CatalogImage } from "@/components/catalog-image";

export function GalleryImage({ src, alt, sizes, playing }: { src: string; alt: string; sizes: string; playing: boolean }) {
  return playing
    ? <Image src={src} alt={alt} fill loading="eager" fetchPriority="high" sizes={sizes} className="store-image-enter object-contain" />
    : <CatalogImage key={src} src={src} alt={alt} priority quality={75} sizes={sizes} className="store-image-enter object-contain" />;
}
