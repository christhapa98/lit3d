import { cn } from "cn";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { StageFilter } from "@/modules/studio/data/order-stages";
export function StageTabs({ stages, stage, onStage }: { stages: { key: StageFilter; count: number }[]; stage: StageFilter; onStage: (stage: StageFilter) => void }) {
  const t = useTranslations("Admin");
  return <div role="group" aria-label={t("stageFilter")} className="flex gap-1 overflow-x-auto scrollbar-none">{stages.map(({ key, count }) => <Button key={key} variant="ghost" aria-pressed={stage === key} onClick={() => onStage(key)} className={cn("h-10 rounded-md px-3", stage === key ? "bg-foreground/[0.07] hover:bg-foreground/[0.07] dark:hover:bg-foreground/[0.07]" : "text-muted-foreground")}>{t(`stage_${key}`)}<span className="text-xs text-muted-foreground tabular-nums">{count}</span></Button>)}</div>;
}
