import { getLocale, getTranslations } from "next-intl/server";
import { Link, getPathname } from "@/core/i18n/routing";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

export async function SearchForm({
  keyword,
  sort,
}: {
  keyword: string;
  sort: string;
}) {
  const [t, locale] = await Promise.all([getTranslations("Store"), getLocale()]);

  return (
    <form action={getPathname({ locale, href: "/shop" })} method="GET" className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="relative flex-1">
        <label htmlFor="model-search" className="sr-only">{t("searchLabel")}</label>
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        <Input
          id="model-search"
          name="q"
          defaultValue={keyword}
          placeholder={t("searchPlaceholder")}
          maxLength={120}
          className="h-11 rounded-md border-border/60 bg-background pl-10 pr-4 text-sm transition-colors focus:border-foreground/30 focus:bg-background"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-11 items-center gap-2 rounded-md border border-border/60 bg-background px-3.5 text-sm transition-colors focus-within:border-foreground/30 focus-within:bg-background">
          <span className="sr-only">{t("sort")}</span>
          <select
            name="sort"
            defaultValue={sort}
            className="w-full bg-transparent text-sm text-foreground outline-none cursor-pointer"
          >
            <option value="score">{t("relevance")}</option>
            <option value="hotScore">{t("trending")}</option>
            <option value="newUploads">{t("newest")}</option>
            <option value="downloadCount">{t("popular")}</option>
          </select>
        </label>
        <Button type="submit" className="h-11 rounded-md px-6 font-medium">
          {t("search")}
        </Button>
        {(keyword || sort !== "score") && <Button variant="ghost" nativeButton={false} render={<Link href="/shop" />} className="h-11">{t("resetFilters")}</Button>}
      </div>
    </form>
  );
}
