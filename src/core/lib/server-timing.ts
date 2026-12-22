import { AsyncLocalStorage } from "node:async_hooks";

type Entry = { name: string; ms: number };
const store = new AsyncLocalStorage<Entry[]>();
const slowMs = Number(process.env.SLOW_UPSTREAM_MS) || 2000;

/** Time an upstream call. Logs slow calls; adds to the Server-Timing header inside `withServerTiming`. */
export async function timed<T>(name: string, run: () => Promise<T>): Promise<T> {
  const start = performance.now();
  try {
    return await run();
  } finally {
    const ms = performance.now() - start;
    store.getStore()?.push({ name, ms });
    if (ms > slowMs) console.warn(`[slow-upstream] ${name} ${Math.round(ms)}ms`);
  }
}

export function serverTimingHeader(entries: Entry[]) {
  return entries.map(entry => `${entry.name.replace(/[^\w-]/g, "_")};dur=${entry.ms.toFixed(1)}`).join(", ");
}

/** Wrap a route handler so its response carries a Server-Timing header. */
export function withServerTiming<Args extends unknown[]>(handler: (...args: Args) => Promise<Response>) {
  return (...args: Args) => {
    const entries: Entry[] = [];
    return store.run(entries, async () => {
      const start = performance.now();
      const response = await handler(...args);
      entries.push({ name: "total", ms: performance.now() - start });
      try { response.headers.set("Server-Timing", serverTimingHeader(entries)); } catch { /* immutable headers */ }
      return response;
    });
  };
}
