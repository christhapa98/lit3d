"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/core/network";
import { endpoints, BASE_URL } from "@/core/constants/endpoints";
export function useCancellation(id: string) {
  const [reason, setReason] = useState("");
  const qc = useQueryClient();
  const mutation = useMutation({ mutationFn: () => apiClient.patch(`${endpoints.orders}/${id}`, { reason }, { baseUrl: BASE_URL, retries: 0 }), onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }) });
  return { reason, setReason, mutation };
}
