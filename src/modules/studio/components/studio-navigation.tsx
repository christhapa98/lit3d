"use client";
import { cn } from "cn";
import { Activity, ClipboardList, LayoutDashboard, Settings2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
export type StudioSection = "overview" | "orders" | "setup" | "operations";
const items = [{ key: "overview", icon: LayoutDashboard }, { key: "orders", icon: ClipboardList }, { key: "setup", icon: Settings2 }, { key: "operations", icon: Activity }] as const;
interface StudioNavigationProps { section: StudioSection; onSection: (section: StudioSection) => void; reviewCount?: number; children?: React.ReactNode }
export function StudioNavigation({ section, onSection, reviewCount = 0, children }: StudioNavigationProps) {
  const t = useTranslations("Admin");
  return <aside className="sticky top-16 z-30 border-b border-border bg-background lg:flex lg:h-[calc(100dvh-4rem)] lg:flex-col lg:justify-between lg:border-r lg:border-b-0">
    <nav aria-label={t("navigation")} className="flex gap-1 overflow-x-auto px-3 py-2 scrollbar-none lg:flex-col lg:py-5">
      {items.map(({ key, icon: Icon }) => <Button key={key} variant="ghost" aria-current={section === key ? "page" : undefined} onClick={() => onSection(key)}
        className={cn("h-11 justify-start gap-3 rounded-md px-3 lg:h-10", section === key ? "bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.07] dark:hover:bg-foreground/[0.07]" : "text-muted-foreground")}>
        <Icon aria-hidden="true" />{t(key)}
        {key === "orders" && reviewCount > 0 && <span className="rounded-full bg-primary px-1.5 text-xs leading-5 text-primary-foreground tabular-nums lg:ml-auto"><span aria-hidden="true">{reviewCount}</span><span className="sr-only">{t("ordersToReview", { count: reviewCount })}</span></span>}
      </Button>)}
    </nav>
    {children && <div className="hidden border-t border-border p-5 lg:block">{children}</div>}
  </aside>;
}
