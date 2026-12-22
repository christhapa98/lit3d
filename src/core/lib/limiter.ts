export class BusyError extends Error {
  constructor() { super("BUSY"); }
}

/** Run at most `concurrency` tasks at once. Up to `maxQueue` more wait in order; beyond that, fail fast with BusyError. */
export function createLimiter(concurrency: number, maxQueue: number) {
  let active = 0;
  const waiting: Array<() => void> = [];
  return async function limit<T>(task: () => Promise<T>): Promise<T> {
    if (active < concurrency) active++;
    else {
      if (waiting.length >= maxQueue) throw new BusyError();
      // The finishing task hands over its slot, so `active` stays unchanged.
      await new Promise<void>(resolve => waiting.push(resolve));
    }
    try {
      return await task();
    } finally {
      const next = waiting.shift();
      if (next) next(); else active--;
    }
  };
}
