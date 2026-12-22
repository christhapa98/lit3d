"use client";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { errorCode } from "@/core/commerce/client-error";
import { money } from "@/core/commerce/pricing";
import type { Checkout } from "@/modules/checkout/hooks/use-checkout";
export function PlaceOrder({ checkout }: { checkout: Checkout }) {
  const t = useTranslations("Store"), text = useTranslations("Checkout"), commerce = useTranslations("Commerce"), errors = useTranslations("CommerceErrors"), locale = useLocale();
  const { block, mutation, quote } = checkout;
  const blockText = block === "error" ? errors(errorCode(quote.error)) : block === "paused" ? commerce("salesPausedCheckout") : block === "undeliverable" ? errors("DELIVERY_UNAVAILABLE") : null;
  const label = mutation.isPending ? t("placingOrder") : quote.isUpdating && !block ? text("updatingTotal") : quote.data && !quote.data.deliveryFeePending ? text("placeOrderTotal", { total: money(quote.data.totalMinor, locale) }) : text("placeOrder");
  return <div className="space-y-4">
    {blockText && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm leading-relaxed">{blockText}</p>}
    {mutation.error && !blockText && <p role="alert" className="text-sm text-destructive">{errors(errorCode(mutation.error))}</p>}
    <Button type="submit" disabled={!checkout.canSubmit} className="h-12 w-full tabular-nums">{label}</Button>
    <p className="text-xs leading-relaxed text-muted-foreground">{t("unpaidNote")}</p>
  </div>;
}
