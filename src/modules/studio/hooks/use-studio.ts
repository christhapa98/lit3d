"use client";
import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/core/network";
import { BASE_URL, endpoints } from "@/core/constants/endpoints";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import type { Order } from "@/core/commerce/types";
export interface StudioSnapshot { settings: BusinessSettings | null; orders: Order[]; total: number; page: number }
const options = { baseUrl: BASE_URL, retries: 0 };
function snapshotQuery(page: number, search: string) {
    return { queryKey: ["studio", page, search], queryFn: async () => (await apiClient.get<StudioSnapshot>(`${endpoints.studio}?${new URLSearchParams({ page: String(page), search })}`, options)).data, retry: false };
}
export function useStudio() {
    const qc = useQueryClient(), [page, setPage] = useState(1), [search, setSearch] = useState("");
    function searchOrders(value: string) { setPage(1); setSearch(value.trim().slice(0, 120)); }
    function showLatest() { setPage(1); setSearch(""); }
    const query = useQuery({ ...snapshotQuery(page, search), placeholderData: keepPreviousData });
    const latest = useQuery(snapshotQuery(1, ""));
    const save = useMutation({ mutationFn: async (value: BusinessSettings) => apiClient.put(endpoints.studio, value, options), onSuccess: () => qc.invalidateQueries({ queryKey: ["studio"] }) });
    const update = useMutation({ mutationFn: async (value: {
            id: string;
            status: string;
            payment_status: string;
        revision?: number;
        production?: Order["production"];
        }) => apiClient.patch(endpoints.studio, value, options), onSuccess: () => { void qc.invalidateQueries({ queryKey: ["studio"] }); void qc.invalidateQueries({ queryKey: ["orders"] }); } });
    return { query, latest, showLatest, save, update, page, setPage, searchOrders };
}
