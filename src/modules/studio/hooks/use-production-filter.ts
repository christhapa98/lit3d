"use client";
import { useState, type FormEvent } from "react";
import type { Order } from "@/core/commerce/types";
export function useProductionFilter(orders: Order[], onSearch?: (query: string) => void) {
  const [query, setQuery] = useState("");
  function submitSearch(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSearch?.(query); }
  const filtered = orders.filter(order => `${order.invoice_number} ${order.customer.name} ${order.customer.email} ${order.customer.phone} ${order.customer.deliveryAddress?.city || ""} ${order.customer.deliveryAddress?.street || ""} ${order.items.map(item => `${item.title} ${item.sku || ""}`).join(" ")}`.toLowerCase().includes(query.toLowerCase().trim()));
  const paid = orders.filter(order => order.payment_status === "paid").reduce((sum, order) => sum + order.total_minor, 0);
  const open = orders.filter(order => !["completed", "cancelled"].includes(order.status)).length;
  return { query, setQuery, filtered, paid, open, submitSearch };
}
