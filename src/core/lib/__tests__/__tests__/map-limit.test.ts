import { describe, expect, it } from "vitest";
import { mapLimit } from "@/core/lib/map-limit";

describe("mapLimit", () => {
  it("keeps input order and never exceeds the concurrency limit", async () => {
    let active = 0, peak = 0;
    const result = await mapLimit([30, 10, 20, 5, 15], 2, async (ms, index) => {
      active++; peak = Math.max(peak, active);
      await new Promise(resolve => setTimeout(resolve, ms));
      active--;
      return index;
    });
    expect(result).toEqual([0, 1, 2, 3, 4]);
    expect(peak).toBe(2);
  });
  it("returns an empty list for no items", async () => {
    expect(await mapLimit([], 4, async () => 1)).toEqual([]);
  });
  it("rejects when any call fails", async () => {
    await expect(mapLimit([1, 2], 2, async n => { if (n === 2) throw new Error("bad"); return n; })).rejects.toThrow("bad");
  });
});
