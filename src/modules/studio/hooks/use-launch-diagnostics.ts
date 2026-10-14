"use client";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/core/network";
import { BASE_URL, endpoints } from "@/core/constants/endpoints";
export function useLaunchDiagnostics() {
  return useQuery({ queryKey: ["launch-diagnostics"], queryFn: async () => (await apiClient.get<Record<string, boolean>>(endpoints.diagnostics, { baseUrl: BASE_URL, retries: 0 })).data, enabled: false, retry: false });
}
