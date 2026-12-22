"use client";
import { useState } from "react";
import { orderTransitions } from "@/core/commerce/order-transitions";
import type { Order } from "@/core/commerce/types";
export function useOrderDraft(order: Order) {
  const [status, setStatus] = useState(order.status), [payment, setPayment] = useState(order.payment_status);
  const [production, setProduction] = useState({ operator: order.production?.operator || "", printer: order.production?.printer || "", paymentReference: order.production?.paymentReference || "", readyDate: order.production?.readyDate || "", note: order.production?.note || "" });
  const cashDelivery = order.fulfillment?.paymentMethod === "cash_delivery";
  const next = (orderTransitions[order.status] || []).filter(value => (value !== "dispatched" || cashDelivery) && !(value === "completed" && order.status === "ready" && cashDelivery));
  const update = { id: order.id, status, payment_status: payment, production, revision: order.revision || 0 };
  return { status, setStatus, payment, setPayment, production, setProduction, statuses: [order.status, ...next], update };
}
