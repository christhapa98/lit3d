import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  it("loads a still preview for GIFs and falls back to the source after a preview error", async () => {
    render(<CatalogImage src={gif} alt="Lamp" sizes="260px" />);
    const image = screen.getByRole("img", {name:"Lamp"});
    expect(image.getAttribute("data-src")).toContain("/api/catalog/image?");
    fireEvent.error(screen.getByRole("img"));
    await waitFor(() => expect(screen.getByRole("img").getAttribute("data-src")).toBe(gif));
    fireEvent.error(screen.getByRole("img"));
    await waitFor(() => expect(screen.getByRole("img").getAttribute("data-src")).toBe(gif));
  });
  it("returns to optimized delivery when a different image is selected", () => {
    const {rerender} = render(<CatalogImage src={gif} alt="Lamp" sizes="260px" />);
    fireEvent.error(screen.getByRole("img"));
    rerender(<CatalogImage src="https://makerworld.bblmw.com/other.gif" alt="Lamp" sizes="260px" />);
    expect(screen.getByRole("img").getAttribute("data-src")).toContain("/api/catalog/image?");
  });
  it("eagerly loads only prioritized images and lazily loads other previews", () => {
    const {rerender} = render(<CatalogImage src={gif} alt="Lamp" sizes="260px" priority />);
    expect(screen.getByRole("img").getAttribute("data-loading")).toBe("eager");
    expect(screen.getByRole("img").getAttribute("data-priority")).toBe("high");
    rerender(<CatalogImage src={gif} alt="Lamp" sizes="260px" />);
    expect(screen.getByRole("img").getAttribute("data-loading")).toBe("lazy");
  });
  it("loads stills as resized WebP from the CDN and falls back to the Next optimizer on error", async () => {
    const still = "https://makerworld.bblmw.com/model.png";
    render(<CatalogImage src={still} alt="Tray" sizes="260px" />);
    expect(screen.getByRole("img").getAttribute("data-src")).toBe(`${still}?x-oss-process=image/resize,w_320/quality,q_60/format,webp`);
    fireEvent.error(screen.getByRole("img"));
    await waitFor(() => expect(screen.getByRole("img").getAttribute("data-src")).toBe(still));
  });
  it("uses the Next optimizer for hosts the CDN cannot resize", () => {
    render(<CatalogImage src="https://public-cdn.bambulab.com/a.png" alt="Part" sizes="260px" />);
    expect(screen.getByRole("img").getAttribute("data-src")).toBe("https://public-cdn.bambulab.com/a.png");
  });
});
