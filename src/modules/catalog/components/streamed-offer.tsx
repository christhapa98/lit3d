"use client";

import { use } from "react";
import { ProductOffer } from "@/components/product-offer";
import { LazyOffer } from "@/modules/catalog/components/lazy-offer";
import type { CatalogOffer } from "@/core/commerce/types";

export function StreamedOffer({ id, offer }: { id: string; offer: Promise<CatalogOffer> }) {
  const value = use(offer);
  // The server lookup ran out of time: try again from the browser.
  if (value.configured && !value.estimate) return <LazyOffer id={id} />;
  return <ProductOffer offer={value} />;
}
