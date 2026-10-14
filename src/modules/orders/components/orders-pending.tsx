import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
export function OrdersPending({ detail }: { detail: boolean }) {
  const t = useTranslations("Store");
  return <div role="status" aria-label={t("loading")} className="mt-8"><span className="sr-only">{t("loading")}</span>
    {detail ? <><Skeleton className="h-12 w-2/3" /><div className="mt-10 grid gap-10 xl:grid-cols-[320px_minmax(0,1fr)]"><Skeleton className="h-96" /><Skeleton className="h-[600px]" /></div></> : <div className="space-y-6">{["first", "second", "third"].map(key => <div key={key} className="flex items-center justify-between gap-6 border-b border-border py-6"><div className="w-2/3 space-y-3"><Skeleton className="h-3 w-36" /><Skeleton className="h-5 w-full max-w-md" /></div><Skeleton className="h-6 w-28" /></div>)}</div>}
  </div>;
}
