"use client";
import { Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import type { BuildPart } from "@/core/commerce/types";
import { checklistCsv } from "@/modules/model/data/build-checklist";
export function ChecklistExport({ title, parts }: { title: string; parts: BuildPart[] }) {
  const t = useTranslations("Store");
  const className = "mt-6 h-11 rounded-md";
  if (!parts.length) return <Button variant="outline" disabled className={className}><Download />{t("exportChecklist")}</Button>;
  const csv = checklistCsv(title, parts, [t("csvModel"), t("csvPart"), t("csvVariant"), t("quantity"), t("csvSupplier")]);
  return <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`} download="lit3d-build-checklist.csv" className={cn(buttonVariants({ variant: "outline" }), className)}><Download />{t("exportChecklist")}</a>;
}
