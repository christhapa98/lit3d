import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { useImageGallery } from "@/core/hooks/use-image-gallery";
afterEach(cleanup);

describe("Shared image gallery", () => {
  it("falls back to the first image when the selected image is removed", () => {
    const { result, rerender } = renderHook(({ images }) => useImageGallery(images), { initialProps: { images: ["one", "two"] } });
    act(() => result.current.next());
    expect(result.current.image).toBe("two");
    rerender({ images: ["three"] });
    expect(result.current.image).toBe("three");
    expect(result.current.index).toBe(0);
  });
  it("handles an empty gallery without an invalid position", () => {
    const { result } = renderHook(() => useImageGallery([]));
    act(() => { result.current.previous(); result.current.next(); });
    expect(result.current.index).toBe(0);
    expect(result.current.image).toBeUndefined();
  });
});
