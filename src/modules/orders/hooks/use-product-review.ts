"use client";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/core/network";
import { endpoints, BASE_URL } from "@/core/constants/endpoints";
export function useProductReview(orderId: string, sku: string) {
  const [displayName, setDisplayName] = useState(""), [body, setBody] = useState(""), [rating, setRating] = useState(5);
  const mutation = useMutation({ mutationFn: () => apiClient.post(endpoints.reviews, { orderId, sku, displayName, body, rating }, { baseUrl: BASE_URL, retries: 0 }) });
  return { displayName, setDisplayName, body, setBody, rating, setRating, mutation };
}
