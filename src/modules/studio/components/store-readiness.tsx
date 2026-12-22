import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { salesReadiness } from "@/modules/studio/data/sales-readiness";
import type { SetupSection } from "@/modules/studio/components/setup-navigation";
import { SalesStatus } from "@/modules/studio/components/sales-status";
import { StudioPanel } from "@/modules/studio/components/studio-panel";
export function StoreReadiness({ settings, onSetup }: { settings: BusinessSettings | null; onSetup: (section: SetupSection) => void }) {
  const t = useTranslations("Admin"), commerce = useTranslations("Commerce");
  const checks = settings ? salesReadiness(settings).checks : [];
  return <StudioPanel title={t("readiness")} description={settings ? t("readinessProgress", { ready: checks.filter(check => check.ready).length, total: checks.length }) : t("readinessEmpty")} action={<SalesStatus enabled={!!settings?.commerce?.enabled} />}>
    <ul className="space-y-1">{checks.map(check => <li key={check.key} className="flex min-h-10 items-center gap-3 text-sm">
      {check.ready ? <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" /> : <Circle aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}
      <span className="min-w-0 flex-1">{commerce(check.key)}<span className="sr-only"> — {commerce(check.ready ? "configured" : "missing")}</span></span>
      {!check.ready && <Button variant="ghost" onClick={() => onSetup(check.section)}>{t("completeSetup")}<ArrowRight aria-hidden="true" /></Button>}
    </li>)}</ul>
    <Button variant="outline" className="mt-4" onClick={() => onSetup(settings ? "launch" : "business")}>{t(settings ? "openSalesControls" : "startSetup")}</Button>
  </StudioPanel>;
}
