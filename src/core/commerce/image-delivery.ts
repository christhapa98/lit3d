// Match full-width gutters (20/32/48px), 24px gaps, and responsive columns.
export const productImageSizes = "(min-width: 1920px) calc((100vw - 216px) / 6), (min-width: 1536px) calc((100vw - 192px) / 5), (min-width: 1280px) calc((100vw - 168px) / 4), (min-width: 1024px) calc((100vw - 136px) / 4), (min-width: 768px) calc((100vw - 88px) / 2), (min-width: 640px) calc((100vw - 64px) / 2), calc(100vw - 40px)";
export const collectionImageSizes = "(min-width: 1280px) calc((100vw - 168px) / 4), (min-width: 1024px) calc((100vw - 136px) / 4), (min-width: 768px) calc((100vw - 88px) / 2), (min-width: 640px) calc((100vw - 64px) / 2), calc((100vw - 52px) / 2)";
export const modelImageSizes = "(min-width: 1280px) calc(100vw - 668px), (min-width: 1024px) calc(100vw - 556px), (min-width: 768px) calc(100vw - 64px), calc(100vw - 40px)";

export function isGifImage(src: string) {
  try { return new URL(src).pathname.toLowerCase().endsWith(".gif"); }
  catch { return false; }
}

// Bambu's image CDN resizes and re-encodes on its edge (`x-oss-process`), so browsers fetch a small WebP
// straight from the CDN: a 2–4 MB source becomes ~10–60 KB, with no download or Sharp work on our server.
// GIFs are excluded: the CDN keeps them animated (MBs), so they still use the first-frame preview route.
export const imageCdnOrigins = ["https://makerworld.bblmw.com", "https://public-cdn.bblmw.com"];

export function isCdnResizable(src: string) {
  try {
    const url = new URL(src);
    return imageCdnOrigins.includes(url.origin) && !url.search && !url.username && !isGifImage(src);
  } catch { return false; }
}

export function cdnImageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  return `${src}?x-oss-process=image/resize,w_${width}/quality,q_${quality ?? 60}/format,webp`;
}

export function catalogImageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  return `/api/catalog/image?${new URLSearchParams({ src, w: String(width), q: String(quality ?? 60) })}`;
}
