"use client";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/core/network";
import { endpoints, BASE_URL } from "@/core/constants/endpoints";
import { useCartStore } from "@/core/commerce/cart-store";
import { useCartReady } from "@/core/hooks/use-cart-ready";
import type { OrderLine, Order } from "@/core/commerce/types";
export interface CartQuote {
    items: OrderLine[];
    subtotalMinor?: number;
    taxMinor?: number;
    deliveryFeeMinor?: number;
    deliveryFeePending?: boolean;
    deliveryUnavailable?: boolean;
    deliveryWeightGrams?: number;
    taxLabel?: string;
    totalMinor: number;
    leadDays: number;
    currency: string;
    policyHash?: string;
    commerceEnabled?: boolean;
    fulfillment?: Order["fulfillment"];
}
export function useCartQuote(deliveryCity?: string) { const items = useCartStore(s => s.items), ready = useCartReady(); const lines = items.map(({ modelId, profileId, quantity, sku, color }) => ({ modelId, profileId, quantity, sku, color })); return useQuery({ queryKey: ["quote", lines, deliveryCity || ""], queryFn: async () => (await apiClient.post<CartQuote>(endpoints.quote, { items: lines, deliveryCity }, { baseUrl: BASE_URL, retries: 0 })).data, enabled: ready && items.length > 0, retry: false, staleTime: 30000 }); }
