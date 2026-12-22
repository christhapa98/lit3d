"use client";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { StudioPanel } from "@/modules/studio/components/studio-panel";
import { useLaunchDiagnostics } from "@/modules/studio/hooks/use-launch-diagnostics";
export function LaunchDiagnostics() {
  const t = useTranslations("Commerce"), diagnostics = useLaunchDiagnostics();
  return <StudioPanel title={t("integrationChecks")} description={t("integrationNote")}>
    <Button variant="outline" disabled={diagnostics.isFetching} onClick={() => { void diagnostics.refetch(); }} className="h-11">{t("runChecks")}</Button>
    {diagnostics.data && <ul className="mt-4 divide-y divide-border">{Object.entries(diagnostics.data).map(([key, value]) => <li key={key} className="flex items-center justify-between gap-4 py-3 text-sm"><span>{t(`diagnostic_${key}`)}</span><span className="flex shrink-0 items-center gap-2 text-muted-foreground">{value ? <CheckCircle2 aria-hidden="true" className="size-4 text-emerald-600 dark:text-emerald-400" /> : <CircleAlert aria-hidden="true" className="size-4 text-amber-600 dark:text-amber-400" />}{t(value ? "configured" : "missing")}</span></li>)}</ul>}
    {diagnostics.error && <p role="alert" className="mt-3 text-sm text-destructive">{t("requestFailed")}</p>}
  </StudioPanel>;
}
