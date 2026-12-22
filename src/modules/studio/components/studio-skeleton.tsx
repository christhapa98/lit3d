import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
export function StudioSkeleton() {
  const t = useTranslations("Store");
  return <div role="status" className="app-gutter space-y-6 py-8"><span className="sr-only">{t("loading")}</span><Skeleton className="h-9 w-48" /><Skeleton className="h-32 rounded-xl" /><div className="grid gap-6 xl:grid-cols-2"><Skeleton className="h-80 rounded-xl" /><Skeleton className="h-80 rounded-xl" /></div></div>;
}
