import { useTranslations } from "next-intl";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import type { Order } from "@/core/commerce/types";
import { orderOverview } from "@/modules/studio/data/order-overview";
import type { StageFilter } from "@/modules/studio/data/order-stages";
import type { SetupSection } from "@/modules/studio/components/setup-navigation";
import { AttentionList } from "@/modules/studio/components/attention-list";
import { OrderPipeline } from "@/modules/studio/components/order-pipeline";
import { OverviewMetrics } from "@/modules/studio/components/overview-metrics";
import { StoreReadiness } from "@/modules/studio/components/store-readiness";
interface StudioOverviewProps { orders: Order[]; total: number; settings: BusinessSettings | null; onStage: (stage: StageFilter) => void; onOrder: (id: string) => void; onSetup: (section: SetupSection) => void }
export function StudioOverview({ orders, total, settings, onStage, onOrder, onSetup }: StudioOverviewProps) {
  const t = useTranslations("Admin"), overview = orderOverview(orders);
  return <div className="space-y-6">
    <div><OverviewMetrics overview={overview} onStage={onStage} /><p className="mt-3 text-xs text-muted-foreground">{t("overviewScope", { shown: orders.length, total })}</p></div>
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="space-y-6"><AttentionList items={overview.attention} onOrder={onOrder} onAll={() => onStage("all")} /><StoreReadiness settings={settings} onSetup={onSetup} /></div>
      <OrderPipeline pipeline={overview.pipeline} />
    </div>
  </div>;
}
