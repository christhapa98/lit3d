"use client";
import type { FormEvent } from "react";
import type { Order } from "@/core/commerce/types";
import { matchesStage, stageFilters } from "@/modules/studio/data/order-stages";
import { useStudioStore } from "@/modules/studio/store/studio-slice";
export function useProductionFilter(orders: Order[], onSearch?: (query: string) => void) {
  const query = useStudioStore(state => state.query), setQuery = useStudioStore(state => state.setQuery);
  const stage = useStudioStore(state => state.stage), setStage = useStudioStore(state => state.setStage);
  function submitSearch(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSearch?.(query); }
  const matching = orders.filter(order => `${order.invoice_number} ${order.customer.name} ${order.customer.email} ${order.customer.phone} ${order.customer.deliveryAddress?.city || ""} ${order.customer.deliveryAddress?.street || ""} ${order.items.map(item => `${item.title} ${item.sku || ""}`).join(" ")}`.toLowerCase().includes(query.toLowerCase().trim()));
  const filtered = matching.filter(order => matchesStage(order, stage));
  const stages = stageFilters.map(key => ({ key, count: matching.filter(order => matchesStage(order, key)).length }));
  return { query, setQuery, stage, setStage, stages, filtered, submitSearch };
}
