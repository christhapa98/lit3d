"use client";

import { useState } from "react";
import { useImageGallery } from "@/core/hooks/use-image-gallery";
import { isGifImage } from "@/core/commerce/image-delivery";

export function useModelGallery(images: string[]) {
  const uniqueImages = [...new Set(images)];
  const gallery = useImageGallery(uniqueImages);
  const [playingSource, setPlayingSource] = useState<string>();
  const isGif = gallery.image ? isGifImage(gallery.image) : false;
  const playing = isGif && playingSource === gallery.image;
  function toggleAnimation() { if (isGif) setPlayingSource(playing ? undefined : gallery.image); }
  function previous() { setPlayingSource(undefined); gallery.previous(); }
  function next() { setPlayingSource(undefined); gallery.next(); }
  function select(src: string) { setPlayingSource(undefined); gallery.select(src); }
  return { image: gallery.image, index: gallery.index, images: uniqueImages, isGif, playing, toggleAnimation, previous, next, select };
}
