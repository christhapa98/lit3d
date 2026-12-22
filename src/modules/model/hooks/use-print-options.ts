"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useCartStore } from "@/core/commerce/cart-store";
import { estimate } from "@/core/commerce/pricing";
import type { PrintOrderModel, Pricing } from "@/core/commerce/types";

export function usePrintOptions(model: PrintOrderModel, pricing?: Pricing, approved = true, selectedProfileId?: string) {
  const t = useTranslations("Store");
  const [localProfileId, setProfileId] = useState(model.profiles[0]?.id || "");
  const profileId = selectedProfileId ?? localProfileId;
  const [quantity, setQuantity] = useState(1);
  const add = useCartStore(state => state.add);
  const profile = model.profiles.find(item => item.id === profileId);
  let price;
  try {
    if (profile && pricing) price = estimate(profile, quantity, pricing);
  } catch {
    // Profiles without valid estimates cannot be purchased.
  }
  const hasEstimate = !!profile && Number.isFinite(profile.grams) && profile.grams > 0 && Number.isFinite(profile.seconds) && profile.seconds > 0;
  const canAdd = approved && hasEstimate;

  const unavailable = price ? undefined : !profile ? "noProfile" as const : !hasEstimate ? "invalidProfile" as const : "pricing" as const;

  function changeQuantity(value: number) {
    if (Number.isInteger(value) && value >= 1 && value <= 20) setQuantity(value);
  }

  function addToCart() {
    if (!canAdd || !profile) return;
    add({ modelId: model.id, profileId, title: model.title, profileTitle: profile.title, image: model.image, quantity });
    toast.success(t("added"));
  }

  return { profileId, setProfileId, quantity, profile, price, unavailable, canAdd, changeQuantity, addToCart };
}
