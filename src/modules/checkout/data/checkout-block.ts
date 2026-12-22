import type { CartQuote } from "@/core/hooks/use-cart-quote";
export type CheckoutBlock = "error" | "paused" | "undeliverable";
/** Reasons an order cannot be placed that completing the form will not fix. */
export function checkoutBlock({ quote, error, isUpdating, city }: {
    quote?: CartQuote;
    error: unknown;
    isUpdating: boolean;
    city?: string;
}): CheckoutBlock | null {
    if (error) return "error";
    if (!quote) return null;
    if (!quote.commerceEnabled) return "paused";
    if (isUpdating) return null;
    // A fee still pending for a known city means the store has no rate for it.
    if (quote.deliveryUnavailable || (quote.deliveryFeePending && city?.trim())) return "undeliverable";
    return null;
}
