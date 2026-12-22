import type { Order } from "@/core/commerce/types";
import { isOpen, matchesStage, pipelineStatuses } from "@/modules/studio/data/order-stages";

export type AttentionReason = "cancellation" | "overdue" | "review";
export interface AttentionItem { order: Order; reason: AttentionReason }

const priority: readonly AttentionReason[] = ["cancellation", "overdue", "review"];

function localDate(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function attentionReason(order: Order, today: string): AttentionReason | null {
  if (!isOpen(order)) return null;
  if (order.cancellation_request) return "cancellation";
  const readyDate = order.production?.readyDate;
  if (readyDate && readyDate < today && !matchesStage(order, "fulfillment")) return "overdue";
  return order.status === "received" ? "review" : null;
}

function sum(orders: Order[]) {
  return orders.reduce((total, order) => total + order.total_minor, 0);
}

export function orderOverview(orders: Order[], now = new Date()) {
  const today = localDate(now);
  const attention = orders
    .flatMap<AttentionItem>(order => { const reason = attentionReason(order, today); return reason ? [{ order, reason }] : []; })
    .sort((a, b) => priority.indexOf(a.reason) - priority.indexOf(b.reason) || a.order.created_at.localeCompare(b.order.created_at));
  return {
    review: orders.filter(order => matchesStage(order, "review")).length,
    production: orders.filter(order => matchesStage(order, "production")).length,
    fulfillment: orders.filter(order => matchesStage(order, "fulfillment")).length,
    outstandingMinor: sum(orders.filter(order => isOpen(order) && order.payment_status === "unpaid")),
    collectedMinor: sum(orders.filter(order => order.payment_status === "paid")),
    pipeline: pipelineStatuses.map(status => ({ status, count: orders.filter(order => order.status === status).length })),
    attention,
  };
}
