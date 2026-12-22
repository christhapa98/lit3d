"use client";

import { useState, type KeyboardEvent } from "react";
import { useImageGallery } from "@/core/hooks/use-image-gallery";
import { isGifImage } from "@/core/commerce/image-delivery";

export function useModelGallery(images: string[]) {
  const uniqueImages = [...new Set(images)];
  const gallery = useImageGallery(uniqueImages);
  const [playingSource, setPlayingSource] = useState<string>();
  const [enlarged, setEnlarged] = useState(false);
  const isGif = gallery.image ? isGifImage(gallery.image) : false;
  const playing = isGif && playingSource === gallery.image;
  function toggleAnimation() { if (isGif) setPlayingSource(playing ? undefined : gallery.image); }
  function previous() { setPlayingSource(undefined); gallery.previous(); }
  function next() { setPlayingSource(undefined); gallery.next(); }
  function select(src: string) { setPlayingSource(undefined); gallery.select(src); }
  function enlarge() { setEnlarged(true); }
  function navigate(event: KeyboardEvent) {
    if (uniqueImages.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    // The enlarged view is a React child of the gallery, so stop one key press from moving twice.
    event.stopPropagation();
    if (event.key === "ArrowLeft") previous();
    else next();
  }
  return { image: gallery.image, index: gallery.index, images: uniqueImages, isGif, playing, toggleAnimation, previous, next, select, navigate, enlarged, enlarge, setEnlarged };
}
