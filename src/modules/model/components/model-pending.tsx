import { useTranslations } from "next-intl";
import { StoreShell } from "@/components/store-shell";
import { Skeleton } from "@/components/ui/skeleton";

export function ModelPending() {
  const t = useTranslations("Store");
  return <StoreShell><div role="status" aria-label={t("loading")} className="app-gutter py-8">
    <span className="sr-only">{t("loading")}</span>
    <Skeleton className="h-11 w-32 motion-reduce:animate-none" />
    <Skeleton className="mt-6 h-14 w-3/4 motion-reduce:animate-none" />
    <div className="mt-10 grid gap-10 border-t border-border pt-10 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-16">
      <div><Skeleton className="aspect-[4/3] max-h-[600px] rounded-none motion-reduce:animate-none xl:aspect-[3/2]" /><Skeleton className="mt-4 h-11 w-44 motion-reduce:animate-none" /></div>
      <div className="space-y-5"><Skeleton className="h-8 w-2/3 motion-reduce:animate-none" /><Skeleton className="h-11 motion-reduce:animate-none" /><Skeleton className="h-20 motion-reduce:animate-none" /><Skeleton className="h-28 motion-reduce:animate-none" /><Skeleton className="h-12 motion-reduce:animate-none" /></div>
    </div>
  </div></StoreShell>;
}
