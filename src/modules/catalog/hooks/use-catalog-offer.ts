"use client";

import { useQuery } from "@tanstack/react-query";
import { getCatalogOffer } from "@/modules/catalog/data/catalog-api";

export function useCatalogOffer(id: string, enabled: boolean) {
  return useQuery({
    queryKey: ["catalog-offer", id],
    queryFn: ({ signal }) => getCatalogOffer(id, signal),
    enabled,
    staleTime: 3 * 60 * 1000,
    retry: 2,
  });
}
