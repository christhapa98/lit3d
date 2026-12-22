"use client";
import { useEffect } from "react";
import type { StudioSection } from "@/modules/studio/components/studio-navigation";
/** Sections share one page, so each switch starts from the top like a page change. */
export function useSectionScroll(section: StudioSection) {
  useEffect(() => { document.documentElement.scrollTo?.({ top: 0, behavior: "instant" }); }, [section]);
}
