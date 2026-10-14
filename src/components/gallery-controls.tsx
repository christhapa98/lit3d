"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export function GalleryControls({ index, count, previous, next }: {
  index: number;
  count: number;
  previous: () => void;
  next: () => void;
}) {
  const t = useTranslations("Store");
  return (
    <div className="flex items-center justify-between gap-2">
      <Button type="button" variant="outline" size="icon" onClick={previous}
        aria-label={t("previousImage")} className="size-11 rounded-md motion-reduce:transition-none">
        <ChevronLeft />
      </Button>
      <span role="status" aria-live="polite" aria-atomic="true" className="font-mono text-xs text-muted-foreground">
        {t("imagePosition", { current: index + 1, total: count })}
      </span>
      <Button type="button" variant="outline" size="icon" onClick={next}
        aria-label={t("nextImage")} className="size-11 rounded-md motion-reduce:transition-none">
        <ChevronRight />
      </Button>
    </div>
  );
}
