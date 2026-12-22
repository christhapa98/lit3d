/**
 * Resolve with the promise's value if it settles within `ms`, else `fallback`.
 * The original promise keeps running, so a slow fetch still warms caches for the next request.
 */
export function within<T, F>(promise: Promise<T>, ms: number, fallback: F): Promise<T | F> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<F>(resolve => { timer = setTimeout(() => resolve(fallback), ms); });
  promise.catch(() => undefined);
  return Promise.race([promise.catch(() => fallback), timeout]).finally(() => clearTimeout(timer));
}
