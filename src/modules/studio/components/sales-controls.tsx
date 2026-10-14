"use client";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { CheckCircle2, Circle, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
import { salesReadiness } from "@/modules/studio/data/sales-readiness";
import type { SetupSection } from "@/modules/studio/components/setup-navigation";
export function SalesControls({ form, onSection }: { form: UseFormReturn<BusinessSettings>; onSection: (section: SetupSection) => void }) {
  useWatch({ control: form.control });
  const commerce = useTranslations("Commerce"), admin = useTranslations("Admin");
  const readiness = salesReadiness(form.getValues());
  return <section className="space-y-6">
    <div><h3 className="text-lg font-semibold">{commerce("launchReadiness")}</h3><p className="mt-2 text-sm text-muted-foreground">{admin("liveReadinessNote")}</p></div>
    <ul className="space-y-2">{readiness.checks.map(check => <li key={check.key} className="flex items-center justify-between gap-4 rounded-lg bg-muted/40 px-4 py-3"><div className="flex items-center gap-3">{check.ready ? <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" /> : <Circle aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />}<div><p className="text-sm font-medium">{commerce(check.key)}</p><p className="mt-1 text-xs text-muted-foreground">{commerce(check.ready ? "configured" : "missing")}</p></div></div>{!check.ready && <Button type="button" variant="ghost" onClick={() => onSection(check.section)}>{admin("completeSetup")}<ArrowRight aria-hidden="true" /></Button>}</li>)}</ul>
    <p id="sales-readiness-help" role="status" className="text-sm">{admin(readiness.ready ? "readyToEnable" : "completeBeforeEnable")}</p>
    <div className="flex items-center gap-3 rounded-lg border border-border p-4"><Controller name="commerce.enabled" control={form.control} render={({ field }) => <Checkbox id="commerce-enabled" name={field.name} ref={field.ref} checked={field.value || false} onCheckedChange={field.onChange} onBlur={field.onBlur} disabled={!readiness.ready && !field.value} aria-describedby="sales-readiness-help" />} /><Label htmlFor="commerce-enabled">{commerce("enableSales")}</Label></div>
  </section>;
}
