"use client";

import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CatalogCard } from "@/modules/catalog/components/catalog-card";
import { CatalogGridSkeleton } from "@/modules/catalog/components/catalog-skeleton";
import { useCatalog } from "@/modules/catalog/hooks/use-catalog";
import type { CatalogOffer, ModelSummary } from "@/core/commerce/types";

export interface CatalogGridProps {
  initialModels: ModelSummary[];
  total: number;
  keyword?: string;
  sort?: string;
  /** Starting prices still loading on the server, keyed by model id. */
  offers?: Record<string, Promise<CatalogOffer>>;
}

export function CatalogGrid({ initialModels, total, keyword = "", sort = "score", offers }: CatalogGridProps) {
  const t = useTranslations("Store");
  const { models, total: availableTotal, loading, error, hasMore, loadMore, sentinelRef } = useCatalog({ models: initialModels, total }, keyword, sort);
  return (
    <div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 min-[120rem]:grid-cols-6">
        {models.map((model, index) => <CatalogCard key={model.id} model={model} priority={index === 0} offer={offers?.[model.id]} />)}
      </div>
      {loading && <div className="mt-10"><CatalogGridSkeleton count={4} /></div>}
      <div ref={sentinelRef} className="mt-12 flex flex-col items-center justify-center gap-4 py-4 text-center">
        {loading && <div role="status" className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" /><span>{t("loadingMore")}</span>
        </div>}
        {error && <Button variant="outline" size="sm" onClick={loadMore} className="h-11 rounded-md text-xs">{t("loadError")}</Button>}
        {!loading && !error && hasMore && <Button variant="ghost" size="sm" onClick={loadMore} className="h-11 rounded-md text-xs text-muted-foreground">{t("loadMore")}</Button>}
        {!hasMore && models.length > 0 && <p className="font-mono text-xs text-muted-foreground">{t(availableTotal > models.length ? "firstResults" : "allLoaded", { count: models.length })}</p>}
      </div>
    </div>
  );
}
