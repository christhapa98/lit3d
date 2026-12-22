import { create } from "zustand";
import type { StageFilter } from "@/modules/studio/data/order-stages";
import type { StudioSection } from "@/modules/studio/components/studio-navigation";
import type { SetupSection } from "@/modules/studio/components/setup-navigation";

interface StudioUiState {
  section: StudioSection;
  setupSection: SetupSection;
  stage: StageFilter;
  query: string;
  expandedOrderId: string | null;
  setSection: (section: StudioSection) => void;
  setSetupSection: (section: SetupSection) => void;
  setStage: (stage: StageFilter) => void;
  setQuery: (query: string) => void;
  toggleOrder: (id: string) => void;
  openStage: (stage: StageFilter) => void;
  openOrder: (id: string) => void;
  openSetup: (section: SetupSection) => void;
}

export const useStudioStore = create<StudioUiState>(set => ({
  section: "overview",
  setupSection: "business",
  stage: "all",
  query: "",
  expandedOrderId: null,
  setSection: section => set({ section }),
  setSetupSection: setupSection => set({ setupSection }),
  setStage: stage => set({ stage }),
  setQuery: query => set({ query }),
  toggleOrder: id => set(state => ({ expandedOrderId: state.expandedOrderId === id ? null : id })),
  openStage: stage => set({ section: "orders", stage, query: "" }),
  openOrder: id => set({ section: "orders", stage: "all", query: "", expandedOrderId: id }),
  openSetup: setupSection => set({ section: "setup", setupSection }),
}));
