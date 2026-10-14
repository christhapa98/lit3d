import { describe, expect, it } from "vitest";
import { catalogImageLoader, isGifImage } from "@/core/commerce/image-delivery";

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
});
