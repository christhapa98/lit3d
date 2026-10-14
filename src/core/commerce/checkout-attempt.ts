export interface CheckoutAttempt { signature: string; id: string }
const key = "lit3d-checkout-attempt";
function browserStorage() {
  try { return typeof window === "undefined" ? undefined : window.sessionStorage; } catch { return undefined; }
}
/** Store only a hash and request ID; customer details are never persisted here. */
export async function checkoutAttempt(signature: string, previous?: CheckoutAttempt, storage = browserStorage()): Promise<CheckoutAttempt> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(signature));
  const hash = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
  if (previous?.signature === hash) return previous;
  try {
    const raw = storage?.getItem(key);
    const saved = raw ? JSON.parse(raw) : null;
    if (saved?.signature === hash && typeof saved.id === "string" && /^[0-9a-f-]{36}$/.test(saved.id)) return saved;
  } catch { /* Storage is optional; the in-memory attempt still supports retries. */ }
  const attempt = { signature: hash, id: crypto.randomUUID() };
  try { storage?.setItem(key, JSON.stringify(attempt)); } catch { /* Private browsing may disable storage. */ }
  return attempt;
}
export function clearCheckoutAttempt(storage = browserStorage()) {
  try { storage?.removeItem(key); } catch { /* Checkout success must not depend on storage availability. */ }
}
