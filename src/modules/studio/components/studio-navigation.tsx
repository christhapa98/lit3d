"use client";
import { ClipboardList, Settings2, Activity } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
export type StudioSection = "orders" | "setup" | "operations";
export function StudioNavigation({ section, onSection }: { section: StudioSection; onSection: (section: StudioSection) => void }) {
  const t = useTranslations("Admin");
  const items = [{ key: "orders", icon: ClipboardList }, { key: "setup", icon: Settings2 }, { key: "operations", icon: Activity }] as const;
  return <nav aria-label={t("navigation")} className="flex gap-2 overflow-x-auto border-b border-border pb-4 lg:sticky lg:top-24 lg:flex-col lg:border-b-0 lg:min-h-[60dvh] lg:border-r lg:pr-6">
    {items.map(({ key, icon: Icon }) => <Button key={key} variant={section === key ? "secondary" : "ghost"} aria-current={section === key ? "page" : undefined} onClick={() => onSection(key)} className="h-11 justify-start gap-3 rounded-md px-3 text-sm"><Icon aria-hidden="true" />{t(key)}</Button>)}
  </nav>;
}
