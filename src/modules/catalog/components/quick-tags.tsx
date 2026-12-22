import { PopularTags } from "@/modules/catalog/components/popular-tags";
import { TagDirectory } from "@/modules/catalog/components/tag-directory";

/** Popular tags in one swipeable row, with the full directory as a dropdown at the end. */
export function QuickTags({ currentKeyword = "", sort = "score" }: { currentKeyword?: string; sort?: string }) {
  return (
    <div className="relative mt-4 flex items-center gap-2">
      <PopularTags keyword={currentKeyword} sort={sort} />
      {/* Keyed by keyword so the dropdown closes after a tag is picked. */}
      <TagDirectory key={currentKeyword} keyword={currentKeyword} sort={sort} />
    </div>
  );
}
