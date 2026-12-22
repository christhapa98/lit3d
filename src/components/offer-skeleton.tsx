import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

export function OfferSkeleton() {
  const t = useTranslations("Store");
  return (
    <div role="status" aria-label={t("loading")} className="space-y-1.5">
      <Skeleton aria-hidden="true" className="h-5 w-2/5 motion-reduce:animate-none" />
      <Skeleton aria-hidden="true" className="h-4 w-3/5 motion-reduce:animate-none" />
    </div>
  );
}
