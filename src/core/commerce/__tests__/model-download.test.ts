import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/core/network", () => ({ apiClient: { get: vi.fn() } }));
vi.mock("@/core/commerce/makerworld", () => ({ getModel: vi.fn() }));
import { apiClient } from "@/core/network";
import { getModel } from "@/core/commerce/makerworld";
import { downloadModelFile } from "@/core/commerce/model-download";
import { GET } from "@/app/api/catalog/download/route";
const sourceUrl = "https://makerworld.com/en/models/12";
beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getModel).mockResolvedValue({ sourceUrl, files: [{ id: "guide", name: 'Assembly – guide.pdf', url: "https://makerworld.bblmw.com/guide.pdf" }] } as never);
});
describe("Public model file download", () => {
  it("delivers creator files as attachments without caching signed assets", async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: new Uint8Array([1, 2, 3]).buffer } as never);
    const response = await GET(new Request("http://localhost/api/catalog/download?model=12&file=guide"));
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Disposition")).toContain("Assembly%20%E2%80%93%20guide.pdf");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([1, 2, 3]);
  });
  it("rejects invalid model IDs and unknown file IDs before requesting a file", async () => {
    await expect(downloadModelFile("../secret", "guide")).rejects.toThrow("INVALID_FILE");
    expect(getModel).not.toHaveBeenCalled();
    expect((await GET(new Request("http://localhost/api/catalog/download?model=12&file=unknown"))).status).toBe(404);
    expect(apiClient.get).not.toHaveBeenCalled();
  });
  it("hands off files requiring source access instead of using unsafe URLs", async () => {
    vi.mocked(getModel).mockResolvedValue({ sourceUrl, files: [{ id: "guide", name: "Guide.pdf", url: "https://evil.example/file" }] } as never);
    const response = await GET(new Request("http://localhost/api/catalog/download?model=12&file=guide"));
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(sourceUrl);
    expect(apiClient.get).not.toHaveBeenCalled();
  });
  it("falls back to the original model when a public file is blocked or oversized", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("TOO_LARGE"));
    expect(await downloadModelFile("12", "guide")).toEqual({ sourceUrl });
  });
});
