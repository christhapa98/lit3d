import { Skeleton } from "@/components/ui/skeleton";

export function CatalogCardSkeleton() {
  return (
    <div className="flex min-w-0 flex-col">
      <Skeleton className="aspect-square w-full rounded-none bg-muted/60 motion-reduce:animate-none" />
      <div className="mt-3 h-11" />
      <div className="mt-4 space-y-3">
        <Skeleton className="h-10 w-4/5 rounded bg-muted/70 motion-reduce:animate-none" />
        <Skeleton className="h-4 w-1/2 rounded bg-muted/50 motion-reduce:animate-none" />
        <Skeleton className="h-3 w-3/5 rounded bg-muted/50 motion-reduce:animate-none" />
        <Skeleton className="h-3 w-2/3 rounded bg-muted/50 motion-reduce:animate-none" />
      </div>
    </div>
  );
}

export function CatalogGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 min-[120rem]:grid-cols-6">
      {Array.from({ length: count }).map((_, i) => (
        <CatalogCardSkeleton key={i} />
      ))}
    </div>
  );
}
