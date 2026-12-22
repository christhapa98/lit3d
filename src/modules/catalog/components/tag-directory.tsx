import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { TagChip } from "@/modules/catalog/components/tag-chip";
import { TAG_GROUPS, isTagActive, tagHref } from "@/modules/catalog/data/tags";

/** Dropdown of every tag, grouped by theme. Positioned against the parent row. */
export async function TagDirectory({ keyword, sort }: { keyword: string; sort: string }) {
  const t = await getTranslations("Store");
  return (
    <details className="group/tags shrink-0">
      <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-border px-3.5 text-xs sm:px-4 font-medium transition-colors hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring group-open/tags:border-foreground group-open/tags:bg-foreground group-open/tags:text-background motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
        <SlidersHorizontal aria-hidden="true" className="size-3.5" />
        <span className="sr-only sm:not-sr-only">{t("allTags")}</span>
        <ChevronDown aria-hidden="true" className="hidden size-3.5 sm:block transition-transform group-open/tags:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="absolute inset-x-0 top-full z-30 mt-2 grid max-h-[60vh] gap-x-8 gap-y-6 overflow-y-auto rounded-xl border border-border bg-background p-5 shadow-lg sm:grid-cols-2 lg:grid-cols-4">
        {TAG_GROUPS.map(group => (
          <section key={group.id} aria-labelledby={`tag-group-${group.id}`}>
            <h3 id={`tag-group-${group.id}`} className="mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{t(group.labelKey)}</h3>
            <div className="flex flex-wrap gap-2">
              {group.tags.map(tag => (
                <TagChip key={tag.id} href={tagHref(tag, sort)} active={isTagActive(tag, keyword)}>{t(tag.labelKey)}</TagChip>
              ))}
            </div>
          </section>
        ))}
      </div>
    </details>
  );
}
