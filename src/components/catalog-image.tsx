"use client";

import Image from "next/image";
import { catalogImageLoader } from "@/core/commerce/image-delivery";

export function CatalogImage({ src, alt, sizes, className, priority = false, quality = 60 }: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  quality?: 60 | 75;
}) {
  // Every image goes through the local route, which fetches it through the MakerWorld proxy.
  return (
    <Image src={src} alt={alt} fill quality={quality} sizes={sizes} className={className}
      loader={catalogImageLoader}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
  );
}
