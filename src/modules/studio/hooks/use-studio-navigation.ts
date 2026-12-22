"use client";
import type { StageFilter } from "@/modules/studio/data/order-stages";
import { useStudioStore } from "@/modules/studio/store/studio-slice";

/** Jumps from the overview into orders. The overview describes the latest orders, so any search is cleared first. */
export function useStudioNavigation(showLatest: () => void) {
  const openStageView = useStudioStore(state => state.openStage), openOrderView = useStudioStore(state => state.openOrder);
  function openStage(stage: StageFilter) { showLatest(); openStageView(stage); }
  function openOrder(id: string) {
    showLatest();
    openOrderView(id);
    requestAnimationFrame(() => document.getElementById(`order-${id}`)?.scrollIntoView?.({ block: "start", behavior: "instant" }));
  }
  return { openStage, openOrder };
}
