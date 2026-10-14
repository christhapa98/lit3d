"use client";
import { useState } from "react";
import { useCartStore } from "@/core/commerce/cart-store";
import { useRouter } from "@/core/i18n/routing";
import type { PurchaseOffer } from "@/core/commerce/storefront-settings";
export function useProductPurchase(offer: PurchaseOffer, image: string | null) {
  const [color, setColor] = useState(offer.colors[0]);
  const add = useCartStore(state => state.add);
  const router = useRouter();
  function purchase() {
    if (!offer.colors.includes(color)) return;
    add({ modelId: offer.modelId, profileId: offer.profileId, sku: offer.sku, color, title: offer.title, profileTitle: offer.material, image, quantity: 1 });
    router.push("/cart");
  }
  return { color, setColor, purchase };
}
