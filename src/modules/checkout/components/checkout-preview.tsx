"use client";
import { QuoteSummary } from "@/components/quote-summary";
import { useCartStore } from "@/core/commerce/cart-store";
import { useCartQuote } from "@/core/hooks/use-cart-quote";
/** Order summary for customers who still need to sign in. */
export function CheckoutPreview() {
  const hasItems = useCartStore(s => s.items.length > 0), quote = useCartQuote();
  return hasItems ? <QuoteSummary quote={quote} showReviewLink /> : null;
}
