import { expect, it } from "vitest";
import { createLimiter } from "@/core/lib/limiter";

function gate() {
  let open!: () => void;
  const promise = new Promise<void>(resolve => { open = resolve; });
  return { promise, open };
}
it("never exceeds the concurrency and runs waiting tasks in order", async () => {
  const limit = createLimiter(2, 10);
  let active = 0, peak = 0;
  const started: number[] = [];
  await Promise.all([0, 1, 2, 3, 4, 5].map(n => limit(async () => {
    started.push(n); peak = Math.max(peak, ++active);
    await new Promise(resolve => setTimeout(resolve, 2));
    active--;
  })));
  expect(peak).toBe(2);
  expect(started).toEqual([0, 1, 2, 3, 4, 5]);
});
it("rejects at once when the queue is full, then recovers", async () => {
  const limit = createLimiter(1, 1), first = gate();
  const running = limit(() => first.promise), queued = limit(async () => "queued");
  await expect(limit(async () => "extra")).rejects.toThrow("BUSY");
  first.open();
  await running;
  expect(await queued).toBe("queued");
  expect(await limit(async () => "later")).toBe("later");
});
it("frees the slot when a task fails", async () => {
  const limit = createLimiter(1, 0);
  await expect(limit(async () => { throw new Error("Offline"); })).rejects.toThrow("Offline");
  expect(await limit(async () => "ok")).toBe("ok");
});
