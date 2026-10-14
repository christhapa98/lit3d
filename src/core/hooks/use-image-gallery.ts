"use client";

import { useState } from "react";

export function useImageGallery(images: string[]) {
  const [selectedImage, setSelectedImage] = useState<string | undefined>(images[0]);
  const found = selectedImage ? images.indexOf(selectedImage) : -1;
  const index = found >= 0 ? found : 0;
  function previous() {
    if (images.length) setSelectedImage(images[(index - 1 + images.length) % images.length]);
  }
  function next() {
    if (images.length) setSelectedImage(images[(index + 1) % images.length]);
  }
  return { index, image: images[index], previous, next, select: setSelectedImage };
}
