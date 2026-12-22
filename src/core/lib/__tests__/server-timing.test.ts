import { describe, expect, it, vi } from "vitest";
import { serverTimingHeader, timed, withServerTiming } from "@/core/lib/server-timing";

describe("Server-Timing", () => {
  it("adds upstream and total durations to the response", async () => {
    const handler = withServerTiming(async () => {
      await timed("bambu-design", async () => "ok");
      return Response.json({ ok: true });
    });
    const header = (await handler()).headers.get("Server-Timing") ?? "";
    expect(header).toMatch(/^bambu-design;dur=[\d.]+, total;dur=[\d.]+$/);
  });
  it("logs slow upstream calls", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(performance, "now").mockReturnValueOnce(0).mockReturnValueOnce(5000);
    await timed("makerworld-data", async () => "ok");
    expect(warn).toHaveBeenCalledWith("[slow-upstream] makerworld-data 5000ms");
    vi.restoreAllMocks();
  });
  it("still records time when the call fails", async () => {
    await expect(timed("down", async () => { throw new Error("x"); })).rejects.toThrow("x");
  });
  it("sanitizes metric names", () => {
    expect(serverTimingHeader([{ name: "a b", ms: 1 }])).toBe("a_b;dur=1.0");
  });
});
