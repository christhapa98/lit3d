"use client";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@clerk/nextjs";
import { apiClient } from "@/core/network";
import { BASE_URL, endpoints } from "@/core/constants/endpoints";
import type { Order } from "@/core/commerce/types";
export function usePreviousCustomerDetails() {
  const { user } = useUser();
  return useQuery({ queryKey: ["previous-customer-details", user?.id], enabled: !!user, queryFn: async () => {
    const orders = (await apiClient.get<Order[]>(`${endpoints.orders}?page=1`, { baseUrl: BASE_URL, retries: 0 })).data;
    const seen = new Set<string>();
    return orders.map(order => order.customer).filter(customer => {
      const key = JSON.stringify(customer.deliveryAddress || { name: customer.name, email: customer.email, phone: customer.phone });
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
  }, retry: false, staleTime: 60000 });
}
