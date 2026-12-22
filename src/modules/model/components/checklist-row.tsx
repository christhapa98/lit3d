"use client";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Checkbox } from "@/components/ui/checkbox";
import type { BuildPart } from "@/core/commerce/types";
interface ChecklistRowProps {
  part: BuildPart;
  checked: boolean;
  onToggle: (partId: string, value: boolean) => void;
}
export function ChecklistRow({ part, checked, onToggle }: ChecklistRowProps) {
  const t = useTranslations("Store");
  const inputId = `part-${part.id}`;
  return <li className="flex items-center gap-3 border-t border-border py-2">
    <Checkbox id={inputId} checked={checked} onCheckedChange={value => onToggle(part.id, value)} />
    <label htmlFor={inputId} className={cn("flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-4 text-sm", checked && "text-muted-foreground")}>
      <span className="min-w-0 flex-1 break-words">
        <span className={cn("block font-medium", checked && "line-through")}>{part.name}</span>
        {part.variant && part.variant !== part.name && <span className="mt-0.5 block text-xs text-muted-foreground">{part.variant}</span>}
      </span>
      <span className="shrink-0 tabular-nums">{t("partQuantity", { count: part.quantity })}</span>
    </label>
    {part.url && <a href={part.url} target="_blank" rel="noreferrer" aria-label={t("supplierFor", { name: part.name })} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs underline underline-offset-4">{t("viewSupplier")}<ArrowUpRight className="size-3" /></a>}
  </li>;
}
