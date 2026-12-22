"use client";

import { useCallback, useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getCatalogPage, nextCatalogOffset, type CatalogPage } from "@/modules/catalog/data/catalog-api";

export function useCatalog(initialPage: CatalogPage, keyword: string, sort: string) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const query = useInfiniteQuery({
    queryKey: ["catalog", keyword, sort],
    queryFn: ({ pageParam, signal }) => getCatalogPage(keyword, sort, pageParam, signal),
    initialPageParam: 0,
    initialData: { pages: [initialPage], pageParams: [0] },
    getNextPageParam: nextCatalogOffset,
    staleTime: 3 * 60 * 1000,
    refetchOnMount: false,
    retry: false,
  });
  const { fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } = query;
  const loadMore = useCallback(() => { void fetchNextPage({ cancelRefetch: false }); }, [fetchNextPage]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage || isFetchingNextPage || isFetchNextPageError) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) loadMore();
    }, { rootMargin: "800px 0px" });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, hasNextPage, isFetchingNextPage, isFetchNextPageError]);

  const seen = new Set<string>();
  const models = query.data.pages.flatMap(page => page.models).filter(model => {
    if (seen.has(model.id)) return false;
    seen.add(model.id);
    return true;
  });
  return {
    models, total: query.data.pages.at(-1)?.total ?? initialPage.total,
    loading: isFetchingNextPage, error: isFetchNextPageError,
    hasMore: hasNextPage, loadMore, sentinelRef,
  };
}
