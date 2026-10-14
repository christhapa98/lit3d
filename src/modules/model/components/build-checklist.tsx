"use client";
import { ArrowUpRight, Download, PackageCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Checkbox } from "@/components/ui/checkbox";
import { buttonVariants } from "@/components/ui/button";
import type { BuildPart } from "@/core/commerce/types";
import { checklistCsv } from "@/modules/model/data/build-checklist";
import { useBuildChecklist } from "@/modules/model/hooks/use-build-checklist";
export function BuildChecklist({ parts, title }: { parts: BuildPart[]; title: string }) {
  const t = useTranslations("Store");
  const checklist = useBuildChecklist(parts);
  if (!parts.length) return null;
  const csv = checklistCsv(title, checklist.remaining, [t("csvModel"), t("csvPart"), t("csvVariant"), t("quantity"), t("csvSupplier")]);
  return <section className="border-t border-border pt-6" aria-labelledby="build-pack-heading">
    <h2 id="build-pack-heading" className="flex items-center gap-2 text-xl font-medium tracking-tight"><PackageCheck className="size-5" />{t("buildPack")}</h2>
    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{t("buildPackNote")}</p>
    <ul className="mt-4 space-y-4">{parts.map(part => <li key={part.id} className="flex items-start gap-3">
      <Checkbox id={`part-${part.id}`} checked={checklist.checked.includes(part.id)} onCheckedChange={value => checklist.toggle(part.id, value)} className="mt-1" />
      <div className="min-w-0 flex-1"><label htmlFor={`part-${part.id}`} className={cn("block cursor-pointer text-sm font-medium", checklist.checked.includes(part.id) && "text-muted-foreground line-through")}>{part.name}</label>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t("partQuantity", { count: part.quantity })} · {t(`partKind_${part.kind}`)}</p>
        {part.variant !== part.name && <p className="mt-1 text-xs text-muted-foreground">{part.variant}</p>}
        {part.url && <a href={part.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-1 text-xs underline underline-offset-4" aria-label={t("supplierFor", { name: part.name })}>{t("viewSupplier")}<ArrowUpRight className="size-3" /></a>}
      </div>
    </li>)}</ul>
    <p className="mt-4 text-xs text-muted-foreground" aria-live="polite">{t("partsRemaining", { count: checklist.remaining.length })}</p>
    <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`} download="lit3d-build-checklist.csv" className={cn(buttonVariants({ variant: "outline" }), "mt-3 h-11 w-full rounded-md")}><Download />{t("exportChecklist")}</a>
  </section>;
}
