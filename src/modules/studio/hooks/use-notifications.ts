"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/core/network";
import { endpoints, BASE_URL } from "@/core/constants/endpoints";
export function useNotifications() {
  const qc = useQueryClient(), options = { baseUrl: BASE_URL, retries: 0 };
  const query = useQuery({ queryKey: ["notifications"], queryFn: async () => (await apiClient.get<{ configured: boolean; notifications: { id: string; state: string; attempts: number }[] }>(endpoints.notifications, options)).data, retry: false });
  const dispatch = useMutation({ mutationFn: () => apiClient.post<{ sent: number; failed: number }>(endpoints.notifications, {}, options), onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }) });
  const retry = useMutation({ mutationFn: (id: string) => apiClient.patch(endpoints.notifications, { id }, options), onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }) });
  return { query, dispatch, retry };
}
