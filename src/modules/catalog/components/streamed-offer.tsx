"use client";

import { use } from "react";
import { ProductOffer } from "@/components/product-offer";
import type { CatalogOffer } from "@/core/commerce/types";

export function StreamedOffer({ offer }: { offer: Promise<CatalogOffer> }) {
  return <ProductOffer offer={use(offer)} />;
}
