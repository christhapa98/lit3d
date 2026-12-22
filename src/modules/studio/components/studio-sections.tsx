"use client";
import { useTranslations } from "next-intl";
import { errorCode } from "@/core/commerce/client-error";
import { OrderPages } from "@/components/order-pages";
import type { StudioSnapshot, useStudio } from "@/modules/studio/hooks/use-studio";
import { useStudioNavigation } from "@/modules/studio/hooks/use-studio-navigation";
import { useStudioStore } from "@/modules/studio/store/studio-slice";
import { LaunchDiagnostics } from "@/modules/studio/components/launch-diagnostics";
import { NotificationPanel } from "@/modules/studio/components/notification-panel";
import { ProductionQueue } from "@/modules/studio/components/production-queue";
import { SettingsForm } from "@/modules/studio/components/settings-form";
import type { StudioSection } from "@/modules/studio/components/studio-navigation";
import { StudioOverview } from "@/modules/studio/components/studio-overview";
/** Orders and setup stay mounted while hidden so unsaved edits survive switching sections. */
export function StudioSections({ section, studio, snapshot }: { section: StudioSection; studio: ReturnType<typeof useStudio>; snapshot: StudioSnapshot }) {
  const t = useTranslations("Store"), errors = useTranslations("CommerceErrors");
  const openSetup = useStudioStore(state => state.openSetup), { openStage, openOrder } = useStudioNavigation(studio.showLatest);
  const latest = studio.latest.data ?? snapshot;
  return <>
    {section === "overview" && <StudioOverview orders={latest.orders} total={latest.total} settings={latest.settings} onStage={openStage} onOrder={openOrder} onSetup={openSetup} />}
    <div hidden={section !== "orders"} className="space-y-4">
      {studio.update.error && <p role="alert" className="text-sm text-destructive">{errors(errorCode(studio.update.error))}</p>}
      <ProductionQueue orders={snapshot.orders} onUpdate={studio.update.mutate} pending={studio.update.isPending || studio.query.isFetching} onSearch={studio.searchOrders}><OrderPages page={studio.page} hasNext={studio.page * 50 < snapshot.total} onPage={studio.setPage} pending={studio.query.isFetching} /></ProductionQueue>
    </div>
    <div hidden={section !== "setup"}><SettingsForm settings={snapshot.settings} onSave={studio.save.mutate} pending={studio.save.isPending}>
      {studio.save.isSuccess && <p role="status" className="text-sm">{t("saved")}</p>}
      {studio.save.error && <p role="alert" className="text-sm text-destructive">{errors(errorCode(studio.save.error))}</p>}
    </SettingsForm></div>
    {section === "operations" && <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2"><LaunchDiagnostics /><NotificationPanel /></div>}
  </>;
}
