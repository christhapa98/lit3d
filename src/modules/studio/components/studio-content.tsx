"use client";
import { StudioOverview } from "@/modules/studio/components/studio-overview";
import { useState } from "react";
import { StudioNavigation, type StudioSection } from "@/modules/studio/components/studio-navigation";
import { useTranslations } from "next-intl";
import { useStudio } from "@/modules/studio/hooks/use-studio";
import { LaunchDiagnostics } from "@/modules/studio/components/launch-diagnostics";
import { NotificationPanel } from "@/modules/studio/components/notification-panel";
import { SettingsForm } from "@/modules/studio/components/settings-form";
import { ProductionQueue } from "@/modules/studio/components/production-queue";
import { OrderPages } from "@/components/order-pages";
import { errorCode } from "@/core/commerce/client-error";
export function StudioContent() {
    const [section, setSection] = useState<StudioSection>("orders");
    const admin = useTranslations("Admin");
    const t = useTranslations("Store"), errors = useTranslations("CommerceErrors"), s = useStudio();
    if (s.query.isPending)
        return <p className="mt-8">{t("loading")}</p>;
    if (s.query.error)
        return <p role="alert" className="mt-8 text-sm text-muted-foreground">{errors(errorCode(s.query.error))}</p>;
    if (!s.query.data)
        return null;
    return <div className="mt-6 grid items-start gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
    <StudioNavigation section={section} onSection={setSection} />
    <div className="min-w-0 space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5"><div><h2 className="text-3xl font-semibold tracking-tight">{admin(section)}</h2><p className="mt-1 text-sm text-muted-foreground">{admin(`${section}Help`)}</p></div><span className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium">{admin(s.query.data.settings?.commerce?.enabled ? "salesOpen" : "salesPaused")}</span></div>
    <div hidden={section !== "setup"} className="space-y-6"><SettingsForm settings={s.query.data.settings} onSave={s.save.mutate} pending={s.save.isPending} /></div>
    <div hidden={section !== "operations"} className="grid items-start gap-6 xl:grid-cols-2">{section === "operations" && <><LaunchDiagnostics /><NotificationPanel /></>}</div>
    {s.save.isSuccess && <p role="status" className="text-sm">{t("saved")}</p>}
    {(s.save.error || s.update.error) && <p role="alert" className="text-sm text-destructive">{errors(errorCode(s.save.error || s.update.error))}</p>}
    <div hidden={section !== "orders"} className="space-y-6"><StudioOverview orders={s.query.data.orders} total={s.query.data.total} /><ProductionQueue orders={s.query.data.orders} onUpdate={s.update.mutate} pending={s.update.isPending || s.query.isFetching} onSearch={s.searchOrders}><OrderPages page={s.page} hasNext={s.page * 50 < s.query.data.total} onPage={s.setPage} pending={s.query.isFetching} /></ProductionQueue></div>
    </div></div>;
}
