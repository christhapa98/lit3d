import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";

const missingStore = /incrementalCache missing|static generation store missing|workStore/i;

/**
 * Cross-request cache backed by the Next.js data cache (`.next/cache` on disk when self-hosted).
 * Falls back to a direct call outside a Next.js request (tests, scripts).
 */
export function sharedCache<Args extends string[], Result>(
  fn: (...args: Args) => Promise<Result>,
  keyParts: string[],
  options: { revalidate: number; tags: (...args: Args) => string[] },
) {
  return async (...args: Args): Promise<Result> => {
    const cached = unstable_cache(fn, [...keyParts, ...args], { revalidate: options.revalidate, tags: options.tags(...args) });
    try {
      return await cached(...args);
    } catch (error) {
      if (error instanceof Error && missingStore.test(error.message)) return fn(...args);
      throw error;
    }
  };
}

/** Expire a tag now. Safe to call outside a Next.js request. */
export function expireTag(tag: string) {
  try {
    revalidateTag(tag, { expire: 0 });
  } catch (error) {
    if (!(error instanceof Error && missingStore.test(error.message))) throw error;
  }
}
