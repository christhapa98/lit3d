"use client";

import { useState } from "react";
import Image from "next/image";
import { catalogImageLoader, cdnImageLoader, isCdnResizable, isGifImage } from "@/core/commerce/image-delivery";

export function CatalogImage({ src, alt, sizes, className, priority = false, quality = 60 }: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  quality?: 60 | 75;
}) {
  // CDN resize (stills) or first-frame preview (GIFs); after an error, fall back to the Next.js optimizer.
  const [failedSource, setFailedSource] = useState<string>();
  const loader = failedSource === src ? undefined : isGifImage(src) ? catalogImageLoader : isCdnResizable(src) ? cdnImageLoader : undefined;
  function handleError() { if (loader) setFailedSource(src); }
  return (
    <Image src={src} alt={alt} fill quality={quality} sizes={sizes} className={className}
      loader={loader} onError={handleError}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
  );
}
