"use client";
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/core/network";
import { endpoints, BASE_URL } from "@/core/constants/endpoints";
import { useCartStore } from "@/core/commerce/cart-store";
import { useCartReady } from "@/core/hooks/use-cart-ready";
import type { OrderLine, Order } from "@/core/commerce/types";

const SETTLE_MS = 400;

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

export type CartQuoteResult = ReturnType<typeof useCartQuote>;

/**
 * Prices the cart. Edits are debounced so typing a city or stepping a quantity sends one request,
 * and the previous quote stays visible meanwhile. `isUpdating` means the shown quote may be stale.
 */
export function useCartQuote(deliveryCity?: string) {
    const items = useCartStore(s => s.items), ready = useCartReady();
    const lines = items.map(({ modelId, profileId, quantity, sku, color }) => ({ modelId, profileId, quantity, sku, color }));
    const latest = JSON.stringify({ items: lines, deliveryCity: deliveryCity?.trim() || undefined });
    const [settled, setSettled] = useState<string>();
    // The stored cart is quoted immediately; only later edits wait for the debounce.
    if (ready && settled === undefined) setSettled(latest);

    useEffect(() => {
        if (!ready) return;
        const timer = setTimeout(() => setSettled(latest), SETTLE_MS);
        return () => clearTimeout(timer);
    }, [latest, ready]);

    const request = settled ?? latest;
    const payload = JSON.parse(request) as { items: typeof lines; deliveryCity?: string };
    const query = useQuery({
        queryKey: ["quote", request],
        queryFn: async () => (await apiClient.post<CartQuote>(endpoints.quote, payload, { baseUrl: BASE_URL, retries: 0 })).data,
        // Both can differ briefly: an emptied cart, or one refilled through undo.
        enabled: ready && items.length > 0 && payload.items.length > 0,
        placeholderData: keepPreviousData,
        retry: false,
        staleTime: 30000,
    });
    return { ...query, isUpdating: request !== latest || query.isFetching };
}
