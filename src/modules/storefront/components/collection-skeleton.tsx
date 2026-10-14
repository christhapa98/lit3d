import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

const slots = ["first", "second", "third", "fourth"] as const;

export function CollectionSkeleton() {
  const t = useTranslations("Store");
  return (
    <div role="status" aria-label={t("loading")} className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {slots.map(slot => (
        <div key={slot} aria-hidden="true">
          <Skeleton className="aspect-square rounded-none motion-reduce:animate-none" />
          <Skeleton className="mt-4 h-6 w-4/5 motion-reduce:animate-none" />
          <Skeleton className="mt-2 h-4 w-3/5 motion-reduce:animate-none" />
          <Skeleton className="mt-3 h-4 w-2/3 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}
