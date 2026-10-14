"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { PurchaseOffer } from "@/core/commerce/storefront-settings";
import { useProductPurchase } from "@/modules/products/hooks/use-product-purchase";
export function ProductPurchase({ offer, image }: { offer: PurchaseOffer; image: string | null }) {
  const t = useTranslations("Commerce");
  const purchase = useProductPurchase(offer, image);
  return <div className="mt-auto space-y-3 pt-6">
    <Label htmlFor={`color-${offer.sku}`}>{t("color")}</Label>
    <Select value={purchase.color} onValueChange={value => { if (value) purchase.setColor(value); }}>
      <SelectTrigger id={`color-${offer.sku}`} className="w-full data-[size=default]:h-11"><SelectValue>{purchase.color}</SelectValue></SelectTrigger>
      <SelectContent>{offer.colors.map(color => <SelectItem key={color} value={color}>{color}</SelectItem>)}</SelectContent>
    </Select>
    <Button onClick={purchase.purchase} className="h-12 w-full">{t("addCart")}</Button>
  </div>;
}
