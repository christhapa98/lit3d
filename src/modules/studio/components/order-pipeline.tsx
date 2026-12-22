import { useTranslations } from "next-intl";
import { StudioPanel } from "@/modules/studio/components/studio-panel";
export function OrderPipeline({ pipeline }: { pipeline: { status: string; count: number }[] }) {
  const t = useTranslations("Admin"), store = useTranslations("Store");
  const max = Math.max(1, ...pipeline.map(step => step.count));
  return <StudioPanel title={t("pipeline")} description={t("pipelineHelp")}>
    <dl className="space-y-3">{pipeline.map(({ status, count }) => <div key={status} className="grid grid-cols-[9.5rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
      <dt className="text-muted-foreground">{store(`status_${status}`)}</dt>
      <dd className="order-last text-right font-medium tabular-nums">{count}</dd>
      <svg aria-hidden="true" className="h-2 w-full overflow-hidden rounded-r-sm bg-muted"><rect width={`${count / max * 100}%`} height="100%" rx="4" className="fill-foreground" /></svg>
    </div>)}</dl>
  </StudioPanel>;
}
