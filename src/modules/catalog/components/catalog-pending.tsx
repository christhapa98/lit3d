import { useTranslations } from "next-intl";
import { CatalogResultsHeader } from "@/modules/catalog/components/catalog-results-header";
import { CatalogGridSkeleton } from "@/modules/catalog/components/catalog-skeleton";

export function CatalogPending() {
  const t = useTranslations("Store");
  return <>
    <CatalogResultsHeader />
    <div role="status" aria-label={t("loading")}><CatalogGridSkeleton /></div>
  </>;
}
