"use client";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useModelDetails, type DetailTab } from "@/modules/model/hooks/use-model-details";
export function ModelDetails({ description, files, fileCount }: { description: ReactNode; files: ReactNode; fileCount: number }) {
  const t = useTranslations("Store");
  const details = useModelDetails();
  const entries: { id: DetailTab; label: string; content: ReactNode }[] = [
    { id: "description", label: t("descriptionTab"), content: description },
    { id: "model-files", label: t("filesGuides", { count: fileCount }), content: files },
  ];
  return <section className="min-w-0">
    <div role="tablist" aria-label={t("modelInformation")} className="flex gap-5 overflow-x-auto border-b border-border md:gap-8">
      {entries.map(entry => <Button key={entry.id} role="tab" id={`${entry.id}-tab`} aria-controls={entry.id} aria-selected={details.active === entry.id} tabIndex={details.active === entry.id ? 0 : -1}
        ref={element => { details.tabs.current[entry.id] = element; }} onClick={() => details.select(entry.id)} onKeyDown={event => details.navigate(event, entry.id)} variant="ghost"
        className={cn("h-14 rounded-none border-b-2 px-0 text-base", details.active === entry.id ? "border-b-foreground text-foreground" : "border-b-transparent text-muted-foreground")}>{entry.label}</Button>)}
    </div>
    {entries.map(entry => <div key={entry.id} id={entry.id} role="tabpanel" aria-labelledby={`${entry.id}-tab`} hidden={details.active !== entry.id} tabIndex={0} className="scroll-mt-28 pt-8 outline-none focus-visible:ring-2 focus-visible:ring-ring">{entry.content}</div>)}
  </section>;
}
