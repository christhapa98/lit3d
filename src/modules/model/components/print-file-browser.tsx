"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ProfileRow } from "@/modules/model/components/profile-row";
import { ProfileFilters } from "@/modules/model/components/profile-filters";
import { ProfileDownloads } from "@/modules/model/components/profile-downloads";
import type { useProfileBrowser } from "@/modules/model/hooks/use-profile-browser";

export function PrintFileBrowser({ browser, total }: {
  browser: ReturnType<typeof useProfileBrowser>;
  total: number;
}) {
  const t = useTranslations("Store");
  return (
    <section id="print-files" className="scroll-mt-28 border-t border-border pt-8" aria-labelledby="print-files-heading">
      <div className="mb-8 flex items-baseline gap-4">
        <h2 id="print-files-heading" className="text-2xl font-medium tracking-tight md:text-3xl">{t("printFiles")}</h2>
        <span className="font-mono text-sm text-muted-foreground">{total}</span>
      </div>
      {total > 0 ? <div className="grid items-start gap-8 md:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_360px] xl:gap-12">
        <div>
          <ProfileFilters browser={browser} />
          <p className="mt-4 text-xs text-muted-foreground" aria-live="polite">{t("matchingFiles", { count: browser.count })}</p>
        </div>
        <div className="min-w-0">
          <div className="divide-y divide-border">{browser.visible.map(profile => <ProfileRow key={profile.id} profile={profile} selected={profile.id === browser.selectedId} onSelect={browser.select} />)}</div>
          {!browser.count && <p className="py-5 text-sm text-muted-foreground">{t("noMatchingFiles")}</p>}
          {browser.count > 3 && <Button variant="ghost" className="mt-3 h-11 rounded-md" onClick={browser.toggleExpanded}>{t(browser.expanded ? "showFewerFiles" : "showAllFiles", { count: browser.count })}</Button>}
        </div>
        {browser.selected && <div className="min-w-0 md:col-start-2 xl:col-start-auto"><ProfileDownloads profile={browser.selected} /></div>}
      </div> : <p className="text-sm text-muted-foreground">{t("noProfiles")}</p>}
    </section>
  );
}
