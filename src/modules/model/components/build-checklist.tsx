"use client";
import { useTranslations } from "next-intl";
import type { BuildPart } from "@/core/commerce/types";
import { ChecklistExport } from "@/modules/model/components/checklist-export";
import { ChecklistGroup } from "@/modules/model/components/checklist-group";
import { groupParts } from "@/modules/model/data/build-checklist";
import { useBuildChecklist } from "@/modules/model/hooks/use-build-checklist";
export function BuildChecklist({ modelId, parts, title }: { modelId: string; parts: BuildPart[]; title: string }) {
  const t = useTranslations("Store");
  const { checked, toggle, remaining, readyCount } = useBuildChecklist(modelId, parts);
  if (!parts.length) return null;
  return <section className="border-t border-border pt-8" aria-labelledby="parts-needed-heading">
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2 id="parts-needed-heading" className="text-xl font-medium tracking-tight">{t("partsNeeded")}</h2>
      <p className="text-sm tabular-nums text-muted-foreground" aria-live="polite">{t("partsReady", { ready: readyCount, total: parts.length })}</p>
    </div>
    <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">{t("partsNeededNote")}</p>
    <div className="mt-8 space-y-8">
      {groupParts(parts).map(group => <ChecklistGroup key={group.kind} kind={group.kind} parts={group.parts} checked={checked} onToggle={toggle} />)}
    </div>
    <ChecklistExport title={title} parts={remaining} />
  </section>;
}
