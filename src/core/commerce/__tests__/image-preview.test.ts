import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import sharp from "sharp";
const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/core/network", () => ({ apiClient: { get: mocks.get } }));
import { getImagePreview, previewInput } from "@/core/commerce/image-preview";
import { GET } from "@/app/api/catalog/image/route";
let gif: ArrayBuffer;
const source = (name: string) => `https://makerworld.bblmw.com/${name}.gif`;
beforeAll(async () => {
  const pixels = Buffer.alloc(64 * 128 * 3);
  pixels.fill(200, 0, 64 * 64 * 3);
  pixels.fill(50, 64 * 64 * 3);
  const encoded = await sharp(pixels, { raw: { width: 64, height: 128, channels: 3, pageHeight: 64 } }).gif({ delay: [100, 100], loop: 0 }).toBuffer();
  expect((await sharp(encoded, { animated: true }).metadata()).pages).toBe(2);
  gif = new Uint8Array(encoded).buffer;
});
beforeEach(() => { vi.resetAllMocks(); mocks.get.mockResolvedValue({ data: gif }); });

describe("Efficient animated image previews", () => {
  it("encodes one frame as a resized WebP instead of sending the whole animation", async () => {
    const bytes = await getImagePreview(source("frame"), 32, 60);
    const metadata = await sharp(Buffer.from(bytes)).metadata();
    expect(metadata.format).toBe("webp");
    expect(metadata.width).toBe(32);
    expect(metadata.height).toBe(32);
    expect(metadata.pages ?? 1).toBe(1);
  });
  it("shares requests and cached source bytes across preview sizes", async () => {
    const src = source("cache");
    const [first, same] = await Promise.all([getImagePreview(src, 32, 60), getImagePreview(src, 32, 60)]);
    expect(first).toBe(same);
    expect(await getImagePreview(src, 32, 60)).toBe(first);
    await getImagePreview(src, 48, 60);
    expect(mocks.get).toHaveBeenCalledTimes(1);
  });
  it.each([
    ["https://untrusted.example/image.gif", 32, 60],
    ["http://makerworld.bblmw.com/image.gif", 32, 60],
    [source("bad-width"), 9999, 60],
    [source("bad-quality"), 32, 100],
    ["https://makerworld.bblmw.com:8443/image.gif", 32, 60],
  ])("rejects unsupported image requests", (src, width, quality) => {
    expect(() => previewInput(String(src), Number(width), Number(quality))).toThrow("INVALID_IMAGE");
    expect(mocks.get).not.toHaveBeenCalled();
  });
  it("does not retain failed downloads, so a later request can recover", async () => {
    mocks.get.mockRejectedValueOnce(new Error("Offline"));
    await expect(getImagePreview(source("recover"), 32, 60)).rejects.toThrow("Offline");
    expect((await getImagePreview(source("recover"), 32, 60)).byteLength).toBeGreaterThan(0);
  });
  it("serves cacheable WebP responses and rejects invalid requests", async () => {
    const params = new URLSearchParams({ src: source("route"), w: "32", q: "60" });
    const response = await GET(new Request(`http://localhost/api/catalog/image?${params}`));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(response.headers.get("cache-control")).toContain("max-age=86400");
    expect((await response.arrayBuffer()).byteLength).toBeGreaterThan(0);
    const invalid = await GET(new Request("http://localhost/api/catalog/image?src=https://evil.example/a.gif&w=32&q=60"));
    expect(invalid.status).toBe(400);
  });
  it("reports a source failure without returning a broken image as a success", async () => {
    mocks.get.mockRejectedValueOnce(new Error("Offline"));
    const params = new URLSearchParams({ src: source("route-error"), w: "32", q: "60" });
    expect((await GET(new Request(`http://localhost/api/catalog/image?${params}`))).status).toBe(502);
  });
});

describe("Image work limits", () => {
  it("bounds simultaneous downloads and answers 503 once the queue is full", async () => {
    let active = 0, peak = 0, release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    mocks.get.mockImplementation(async () => { peak = Math.max(peak, ++active); await gate; active--; throw new Error("Offline"); });
    const request = (n: number) => GET(new Request(`http://localhost/api/catalog/image?${new URLSearchParams({ src: source(`flood-${n}`), w: "32", q: "60" })}`));
    const flood = Array.from({ length: 230 }, (_, n) => request(n));
    const busy = await Promise.race(flood);
    expect(busy.status).toBe(503);
    expect(busy.headers.get("retry-after")).toBe("5");
    release();
    const statuses = (await Promise.all(flood)).map(response => response.status);
    expect(statuses.filter(status => status === 503)).toHaveLength(22);
    expect(peak).toBe(8);
    mocks.get.mockResolvedValue({ data: gif });
    expect((await request(999)).status).toBe(200);
  });
});

describe("Preview disk cache", () => {
  it("serves an encoded preview from disk after a restart without re-downloading", async () => {
    const { mkdtemp } = await import("node:fs/promises");
    const { tmpdir } = await import("node:os");
    const path = await import("node:path");
    vi.stubEnv("IMAGE_CACHE_DIR", await mkdtemp(path.join(tmpdir(), "lit3d-previews-")));
    const src = source("disk");
    const first = await getImagePreview(src, 32, 60);
    await vi.waitFor(async () => {
      vi.resetModules();
      const fresh = await import("@/core/commerce/image-preview");
      mocks.get.mockClear();
      expect(Array.from(await fresh.getImagePreview(src, 32, 60))).toEqual(Array.from(first));
      expect(mocks.get).not.toHaveBeenCalled();
    });
    vi.unstubAllEnvs();
  });
});
