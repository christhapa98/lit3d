import { cn } from "cn";
import { useTranslations } from "next-intl";
export function SalesStatus({ enabled }: { enabled: boolean }) {
  const t = useTranslations("Admin");
  return <span className="inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap"><span aria-hidden="true" className={cn("size-2 rounded-full", enabled ? "bg-emerald-600 dark:bg-emerald-400" : "bg-amber-500")} />{t(enabled ? "salesOpen" : "salesPaused")}</span>;
}
