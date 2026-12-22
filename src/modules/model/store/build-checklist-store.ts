"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
interface BuildChecklistState {
  owned: Record<string, string[]>;
  setOwned: (modelId: string, partId: string, value: boolean) => void;
}
export const useBuildChecklistStore = create<BuildChecklistState>()(persist(set => ({
  owned: {},
  setOwned: (modelId, partId, value) => set(state => {
    const others = (state.owned[modelId] ?? []).filter(id => id !== partId);
    const next = value ? [...others, partId] : others;
    const owned = { ...state.owned };
    if (next.length) owned[modelId] = next; else delete owned[modelId];
    return { owned };
  }),
}), { name: "lit3d-build-checklist" }));
