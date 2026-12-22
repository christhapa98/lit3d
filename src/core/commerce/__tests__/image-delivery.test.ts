import { describe, expect, it } from "vitest";
import { catalogImageLoader, cdnImageLoader, isCdnResizable, isGifImage } from "@/core/commerce/image-delivery";

describe("Responsive catalog image delivery", () => {
  it("identifies GIF sources without being confused by query parameters", () => {
    expect(isGifImage("https://makerworld.bblmw.com/sample.GIF?v=2")).toBe(true);
    expect(isGifImage("https://makerworld.bblmw.com/sample.jpg?name=.gif")).toBe(false);
    expect(isGifImage("invalid")).toBe(false);
  });
  it("encodes the source and requested responsive size in the preview URL", () => {
    const src = "https://makerworld.bblmw.com/sample.gif?v=2&view=front";
    const result = new URL(catalogImageLoader({ src, width: 320 }), "http://localhost");
    expect(result.pathname).toBe("/api/catalog/image");
    expect(result.searchParams.get("src")).toBe(src);
    expect(result.searchParams.get("w")).toBe("320");
    expect(result.searchParams.get("q")).toBe("60");
  });
  it("resizes stills on the source CDN only for known hosts without existing queries", () => {
    expect(isCdnResizable("https://makerworld.bblmw.com/model/a.png")).toBe(true);
    expect(isCdnResizable("https://public-cdn.bblmw.com/operation/b.jpg")).toBe(true);
    expect(isCdnResizable("https://makerworld.bblmw.com/model/a.gif")).toBe(false);
    expect(isCdnResizable("https://makerworld.bblmw.com/model/a.png?v=2")).toBe(false);
    expect(isCdnResizable("https://public-cdn.bambulab.com/a.png")).toBe(false);
    expect(isCdnResizable("https://evil.example/a.png")).toBe(false);
    expect(isCdnResizable("not a url")).toBe(false);
  });
  it("asks the CDN for a WebP at the requested width and quality", () => {
    expect(cdnImageLoader({ src: "https://makerworld.bblmw.com/a.png", width: 384, quality: 75 }))
      .toBe("https://makerworld.bblmw.com/a.png?x-oss-process=image/resize,w_384/quality,q_75/format,webp");
    expect(cdnImageLoader({ src: "https://makerworld.bblmw.com/a.png", width: 640 })).toContain("quality,q_60");
  });
});
