import { useTranslations } from "next-intl";
import { Link } from "@/core/i18n/routing";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
export function ModelOrderLink({ modelId }: { modelId: string }) {
  const t = useTranslations("Store");
  return <Link prefetch={false} href={`/models/${modelId}`} className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full")}>{t("viewOrderingOptions")}</Link>;
}
