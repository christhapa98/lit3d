"use client";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/core/network";
import { endpoints, BASE_URL } from "@/core/constants/endpoints";
import type { Order } from "@/core/commerce/types";
export function useOrders(id?: string) {
    const [page, setPage] = useState(1);
    const query = useQuery({ queryKey: ["orders", id || "all", page], queryFn: async () => {
            if (id)
                return [(await apiClient.get<Order>(`${endpoints.orders}/${id}`, { baseUrl: BASE_URL, retries: 0 })).data];
            return (await apiClient.get<Order[]>(`${endpoints.orders}?page=${page}`, { baseUrl: BASE_URL, retries: 0 })).data;
        }, placeholderData: keepPreviousData, retry: false });
    return { ...query, page, setPage, hasNext: !id && (query.data?.length || 0) === 50 };
}
