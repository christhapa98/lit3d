import { useTranslations } from "next-intl";
import { CatalogGridSkeleton } from "@/modules/catalog/components/catalog-skeleton";

export function CatalogPending() {
  const t = useTranslations("Store");
  return <div role="status" aria-label={t("loading")}><CatalogGridSkeleton /></div>;
}
