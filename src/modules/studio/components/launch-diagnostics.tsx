"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useLaunchDiagnostics } from "@/modules/studio/hooks/use-launch-diagnostics";
export function LaunchDiagnostics() {
  const t = useTranslations("Commerce"), diagnostics = useLaunchDiagnostics();
  return <section className="rounded-xl border border-border p-5"><h2 className="text-xl font-medium">{t("integrationChecks")}</h2><p className="mt-3 text-sm text-muted-foreground">{t("integrationNote")}</p><Button variant="outline" disabled={diagnostics.isFetching} onClick={() => { void diagnostics.refetch(); }} className="mt-4 h-11">{t("runChecks")}</Button>{diagnostics.data && <ul className="mt-4 space-y-2">{Object.entries(diagnostics.data).map(([key, value]) => <li key={key} className="flex justify-between gap-4 text-sm"><span>{t(`diagnostic_${key}`)}</span><span>{t(value ? "configured" : "missing")}</span></li>)}</ul>}{diagnostics.error && <p role="alert" className="mt-3 text-sm text-destructive">{t("requestFailed")}</p>}</section>;
}
