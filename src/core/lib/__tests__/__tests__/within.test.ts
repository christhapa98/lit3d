import { describe, expect, it, vi } from "vitest";
import { within } from "@/core/lib/within";

describe("within", () => {
  it("returns the value when it settles in time", async () => {
    expect(await within(Promise.resolve("ready"), 50, null)).toBe("ready");
  });
  it("returns the fallback when the promise is too slow, without cancelling it", async () => {
    vi.useFakeTimers();
    let finished = false;
    const slow = new Promise(resolve => setTimeout(() => { finished = true; resolve("late"); }, 1000));
    const result = within(slow, 100, null);
    await vi.advanceTimersByTimeAsync(100);
    expect(await result).toBeNull();
    await vi.advanceTimersByTimeAsync(900);
    expect(finished).toBe(true);
    vi.useRealTimers();
  });
  it("returns the fallback when the promise rejects", async () => {
    expect(await within(Promise.reject(new Error("down")), 50, "fallback")).toBe("fallback");
  });
});
