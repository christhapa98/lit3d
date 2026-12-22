import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { CatalogImage } from "@/components/catalog-image";
vi.mock("next/image", () => ({ default: ({ src, alt, loader, loading, fetchPriority, onError }: {
  src: string; alt: string; loader?: (props: {src: string; width: number; quality: number}) => string;
  loading: string; fetchPriority: string; onError: () => void;
}) => (
  // Native img semantics are required to exercise React’s non-bubbling error event.
  // eslint-disable-next-line @next/next/no-img-element
  <img alt={alt} data-src={loader ? loader({src, width: 320, quality: 60}) : src}
  data-loading={loading} data-priority={fetchPriority} onError={onError} />
) }));
afterEach(cleanup);
const gif = "https://makerworld.bblmw.com/model.gif";

describe("Catalog image delivery", () => {
  it("routes GIFs and stills through the local preview route", () => {
    const {rerender} = render(<CatalogImage src={gif} alt="Lamp" sizes="260px" />);
    expect(screen.getByRole("img").getAttribute("data-src")).toContain("/api/catalog/image?");
    rerender(<CatalogImage src="https://makerworld.bblmw.com/model.png" alt="Lamp" sizes="260px" />);
    expect(screen.getByRole("img").getAttribute("data-src")).toContain("/api/catalog/image?");
  });
  it("routes images from every safe host through the local preview route", () => {
    render(<CatalogImage src="https://public-cdn.bambulab.com/a.png" alt="Part" sizes="260px" />);
    expect(screen.getByRole("img").getAttribute("data-src")).toContain("/api/catalog/image?");
  });
  it("eagerly loads only prioritized images and lazily loads other previews", () => {
    const {rerender} = render(<CatalogImage src={gif} alt="Lamp" sizes="260px" priority />);
    expect(screen.getByRole("img").getAttribute("data-loading")).toBe("eager");
    expect(screen.getByRole("img").getAttribute("data-priority")).toBe("high");
    rerender(<CatalogImage src={gif} alt="Lamp" sizes="260px" />);
    expect(screen.getByRole("img").getAttribute("data-loading")).toBe("lazy");
  });
});
