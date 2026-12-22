"use client";

import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

const cards = ["first", "second", "third", "fourth"];

// Client component: reads messages from the provider, so it never forces a route to read request headers.
/** Instant route placeholder shown inside the persistent store shell while a page streams in. */
export function PagePending() {
  const t = useTranslations("Store");
  return (
    <div role="status" aria-label={t("loading")} className="app-gutter w-full py-12">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-12 w-2/3 max-w-xl motion-reduce:animate-none" />
      <Skeleton className="mt-4 h-5 w-full max-w-2xl motion-reduce:animate-none" />
      <div className="mt-10 grid gap-x-6 gap-y-10 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(key => (
          <div key={key} className="space-y-3">
            <Skeleton className="aspect-square motion-reduce:animate-none" />
            <Skeleton className="h-5 w-3/4 motion-reduce:animate-none" />
            <Skeleton className="h-4 w-1/2 motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
