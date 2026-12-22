"use client";

import { ShoppingBag } from "lucide-react";
import { cn } from "cn";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { money } from "@/core/commerce/pricing";

export function PrintOrderAction({ totalMinor, pendingLabel, canAdd, approved, onAdd }: {
  totalMinor?: number;
  pendingLabel: string;
  canAdd: boolean;
  approved: boolean;
  onAdd: () => void;
}) {
  const t = useTranslations("Store"), locale = useLocale();
  return <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-border bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:mt-6 lg:flex-col lg:items-stretch lg:border-0 lg:p-0">
    <div className="min-w-0 flex-1 lg:flex lg:items-baseline lg:justify-between lg:gap-4" aria-live="polite" aria-atomic="true">
      <p className="shrink-0 text-xs text-muted-foreground">{t("estimate")}</p>
      <p key={totalMinor ?? "pending"} className={cn("store-image-enter break-words", totalMinor !== undefined ? "tabular-nums text-lg font-medium tracking-tight lg:text-3xl" : "text-sm text-muted-foreground lg:text-right")}>{totalMinor !== undefined ? money(totalMinor, locale) : pendingLabel}</p>
    </div>
    <Button disabled={!canAdd} aria-describedby="print-unavailable print-availability" onClick={onAdd} className="h-12 shrink-0 motion-safe:transition-[transform,background-color] motion-safe:duration-200 motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-0 motion-reduce:transition-none rounded-md lg:w-full">
      <ShoppingBag aria-hidden="true" />{t(approved ? "addCart" : "approvalPending")}
    </Button>
  </div>;
}
