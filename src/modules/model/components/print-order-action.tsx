"use client";

import { ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { money } from "@/core/commerce/pricing";

export function PrintOrderAction({ totalMinor, canAdd, approved, onAdd }: {
  totalMinor?: number;
  canAdd: boolean;
  approved: boolean;
  onAdd: () => void;
}) {
  const t = useTranslations("Store"), locale = useLocale();
  return <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-border bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:mt-6 lg:flex-col lg:items-stretch lg:border-0 lg:p-0">
    <div className="min-w-0 flex-1 lg:flex lg:items-end lg:justify-between" aria-live="polite" aria-atomic="true">
      <p className="text-xs text-muted-foreground">{t("estimate")}</p>
      <p key={totalMinor ?? "pending"} className="store-image-enter tabular-nums break-words text-lg font-medium tracking-tight lg:text-3xl">{totalMinor !== undefined ? money(totalMinor, locale) : t("pricePending")}</p>
    </div>
    <Button disabled={!canAdd} aria-describedby="print-availability" onClick={onAdd} className="h-12 shrink-0 motion-safe:transition-[transform,background-color] motion-safe:duration-200 motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-0 motion-reduce:transition-none rounded-md lg:w-full">
      <ShoppingBag aria-hidden="true" />{t(approved ? "addCart" : "approvalPending")}
    </Button>
  </div>;
}
