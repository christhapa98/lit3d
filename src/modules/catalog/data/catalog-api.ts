import { apiClient } from "@/core/network";
import { BASE_URL, endpoints } from "@/core/constants/endpoints";
import type { ModelSummary } from "@/core/commerce/types";

export interface CatalogPage {
  models: ModelSummary[];
  total: number;
}

export async function getCatalogPage(keyword: string, sort: string, offset: number, signal?: AbortSignal) {
  const response = await apiClient.get<CatalogPage>(endpoints.catalog, {
    baseUrl: BASE_URL,
    params: { q: keyword, sort, offset },
    signal,
    retries: 0,
  });
  return response.data;
}

export function nextCatalogOffset(last: CatalogPage, pages: CatalogPage[], offset: number) {
  if (!last.models.length) return undefined;
  const seen = new Set(pages.slice(0, -1).flatMap(page => page.models.map(model => model.id)));
  if (last.models.every(model => seen.has(model.id))) return undefined;
  const next = offset + last.models.length;
  return next < last.total ? next : undefined;
}
