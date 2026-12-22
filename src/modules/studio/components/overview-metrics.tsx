import { useLocale, useTranslations } from "next-intl";
import { money } from "@/core/commerce/pricing";
import type { orderOverview } from "@/modules/studio/data/order-overview";
import type { OrderStage } from "@/modules/studio/data/order-stages";
import { OverviewMetric } from "@/modules/studio/components/overview-metric";
const stages = ["review", "production", "fulfillment"] as const;
export function OverviewMetrics({ overview, onStage }: { overview: ReturnType<typeof orderOverview>; onStage: (stage: OrderStage) => void }) {
  const t = useTranslations("Admin"), locale = useLocale();
  return <section aria-label={t("overview")} className="grid gap-px overflow-hidden rounded-xl border border-border bg-border grid-cols-2 sm:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_1.6fr]">
    {stages.map(stage => <OverviewMetric key={stage} label={t(`stage_${stage}`)} value={String(overview[stage])} hint={t(`stageHint_${stage}`)} className={stage === "fulfillment" ? "col-span-2 sm:col-span-1" : undefined} onOpen={() => onStage(stage)} />)}
    <div className="col-span-2 sm:col-span-3 xl:col-span-1"><OverviewMetric label={t("outstanding")} value={money(overview.outstandingMinor, locale)} hint={t("collectedAmount", { amount: money(overview.collectedMinor, locale) })} /></div>
  </section>;
}
