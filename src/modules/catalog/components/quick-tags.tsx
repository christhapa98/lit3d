"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/core/i18n/routing";

export interface QuickTagItem {
  id: string;
  labelKey: string;
  query: string;
}

export const POPULAR_TAGS: QuickTagItem[] = [
  { id: "all", labelKey: "tagAll", query: "" },
  { id: "desk", labelKey: "tagDesk", query: "desk" },
  { id: "organizer", labelKey: "tagOrganizer", query: "organizer" },
  { id: "phone", labelKey: "tagPhone", query: "phone stand" },
  { id: "planter", labelKey: "tagPlanter", query: "planter" },
  { id: "cable", labelKey: "tagCable", query: "cable" },
  { id: "gadget", labelKey: "tagGadget", query: "fidget" },
  { id: "art", labelKey: "tagArt", query: "sculpture" },
  { id: "tools", labelKey: "tagTools", query: "tool" },
  { id: "home", labelKey: "tagHome", query: "kitchen" },
];

export function QuickTags({
  currentKeyword = "",
  sort = "score",
}: {
  currentKeyword?: string;
  sort?: string;
}) {
  const t = useTranslations("Store");
  const normalizedCurrent = currentKeyword.trim().toLowerCase();

  return (
    <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-3 pt-1">
      <span className="shrink-0 text-xs font-mono text-muted-foreground mr-1.5">
        {t("quickSearch")}:
      </span>
      {POPULAR_TAGS.map((tag) => {
        const isActive =
          tag.query === ""
            ? normalizedCurrent === ""
            : normalizedCurrent === tag.query.toLowerCase() ||
              normalizedCurrent.includes(tag.query.toLowerCase());

        const href = tag.query
          ? `/shop?q=${encodeURIComponent(tag.query)}&sort=${sort}`
          : `/shop?sort=${sort}`;

        return (
          <Link
            key={tag.id}
            href={href}
            className={`shrink-0 inline-flex min-h-11 items-center rounded-md px-3 py-2 text-xs font-medium transition-colors ${
              isActive
                ? "bg-foreground text-background font-semibold"
                : "border border-border/60 bg-muted/30 text-muted-foreground hover:bg-muted/80 hover:text-foreground hover:border-border"
            }`}
          >
            {t(tag.labelKey)}
          </Link>
        );
      })}
    </div>
  );
}
