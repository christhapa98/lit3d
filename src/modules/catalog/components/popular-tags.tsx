import { getTranslations } from "next-intl/server";
import { TagChip } from "@/modules/catalog/components/tag-chip";
import { POPULAR_TAGS, isTagActive, tagHref } from "@/modules/catalog/data/tags";

export async function PopularTags({ keyword, sort }: { keyword: string; sort: string }) {
  const t = await getTranslations("Store");
  return (
    <nav aria-label={t("quickSearch")}
      className="scrollbar-none flex min-w-0 flex-1 items-center gap-2 overflow-x-auto overscroll-x-contain pr-10 [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)]">
      <span className="mr-1 hidden shrink-0 font-mono text-xs text-muted-foreground sm:inline">{t("quickSearch")}</span>
      {POPULAR_TAGS.map(tag => (
        <TagChip key={tag.id} href={tagHref(tag, sort)} active={isTagActive(tag, keyword)}>{t(tag.labelKey)}</TagChip>
      ))}
    </nav>
  );
}
