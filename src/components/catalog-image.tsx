"use client";

import { useState } from "react";
import Image from "next/image";
import { catalogImageLoader, isGifImage } from "@/core/commerce/image-delivery";

export function CatalogImage({ src, alt, sizes, className, priority = false, quality = 60 }: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  quality?: 60 | 75;
}) {
  const [failedPreview, setFailedPreview] = useState<string>();
  const preview = isGifImage(src) && failedPreview !== src;
  function handleError() { if (preview) setFailedPreview(src); }
  return (
    <Image src={src} alt={alt} fill quality={quality} sizes={sizes} className={className}
      loader={preview ? catalogImageLoader : undefined} onError={handleError}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
  );
}
