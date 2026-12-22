"use client";
import { useTranslations } from "next-intl";
import type { BuildPart } from "@/core/commerce/types";
import { ChecklistRow } from "@/modules/model/components/checklist-row";
interface ChecklistGroupProps {
  kind: BuildPart["kind"];
  parts: BuildPart[];
  checked: string[];
  onToggle: (partId: string, value: boolean) => void;
}
export function ChecklistGroup({ kind, parts, checked, onToggle }: ChecklistGroupProps) {
  const t = useTranslations("Store");
  return <div>
    <h3 className="text-sm font-medium text-muted-foreground">{t(`partKind_${kind}`)}</h3>
    <ul className="mt-3 grid gap-x-12 lg:grid-cols-2">
      {parts.map(part => <ChecklistRow key={part.id} part={part} checked={checked.includes(part.id)} onToggle={onToggle} />)}
    </ul>
  </div>;
}
