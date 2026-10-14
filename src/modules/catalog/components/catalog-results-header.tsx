import { useTranslations } from "next-intl";

export function CatalogResultsHeader({ total }: { total?: number }) {
  const t = useTranslations("Store");
  return (
    <div className="my-8 flex items-center justify-between border-b border-border pb-4 text-xs text-muted-foreground">
      <span>{total === undefined ? t("liveCatalog") : t("results", { count: total })}</span>
    </div>
  );
}
