"use client";
import type { BuildPart } from "@/core/commerce/types";
import { useBuildChecklistStore } from "@/modules/model/store/build-checklist-store";
export function useBuildChecklist(modelId: string, parts: BuildPart[]) {
  const owned = useBuildChecklistStore(state => state.owned[modelId]);
  const setOwned = useBuildChecklistStore(state => state.setOwned);
  const checked = owned ?? [];
  const remaining = parts.filter(part => !checked.includes(part.id));
  function toggle(partId: string, value: boolean) { setOwned(modelId, partId, value); }
  return { checked, toggle, remaining, readyCount: parts.length - remaining.length };
}
