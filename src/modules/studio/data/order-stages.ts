import type { Order } from "@/core/commerce/types";

export const orderStages = {
  review: ["received"],
  production: ["confirmed", "queued", "printing", "quality_check"],
  fulfillment: ["ready", "dispatched"],
  closed: ["completed", "cancelled"],
} as const satisfies Record<string, readonly string[]>;

export type OrderStage = keyof typeof orderStages;
export type StageFilter = OrderStage | "all";
export const stageFilters: readonly StageFilter[] = ["all", "review", "production", "fulfillment", "closed"];

/** Statuses an open order passes through, in working order. */
export const pipelineStatuses = [...orderStages.review, ...orderStages.production, ...orderStages.fulfillment] as const;

export function matchesStage(order: Pick<Order, "status">, stage: StageFilter) {
  return stage === "all" || (orderStages[stage] as readonly string[]).includes(order.status);
}

export function isOpen(order: Pick<Order, "status">) {
  return !matchesStage(order, "closed");
}
