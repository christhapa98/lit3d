"use client";
import { SalesControls } from "@/modules/studio/components/sales-controls";
import { SettingsErrors } from "@/modules/studio/components/settings-errors";
import { SetupNavigation } from "@/modules/studio/components/setup-navigation";
import { OfferSettings } from "@/modules/studio/components/offer-settings";
import { StudioProfileSettings } from "@/modules/studio/components/studio-profile-settings";
import { FieldGuidance } from "@/modules/studio/components/field-guidance";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CommerceSettings } from "@/modules/studio/components/commerce-settings";
import { useSettingsForm } from "@/modules/studio/hooks/use-settings-form";
import { useStudioStore } from "@/modules/studio/store/studio-slice";
import type { BusinessSettings } from "@/core/commerce/settings-schema";
export function SettingsForm({ settings, onSave, pending, children }: {
    settings: BusinessSettings | null;
    onSave: (s: BusinessSettings) => void;
    pending: boolean;
    children?: React.ReactNode;
}) {
    const section = useStudioStore(state => state.setupSection), setSection = useStudioStore(state => state.setSetupSection);
    const admin = useTranslations("Admin");
    const t = useTranslations("Store"), form = useSettingsForm(settings);
    const business = ["name", "address", "email", "taxId"] as const, pricing = ["materialPerGram", "machinePerHour", "setup", "markupPercent", "minimum", "leadDays"] as const;
    return <form onSubmit={form.handleSubmit(onSave)} className="space-y-6">
    <SetupNavigation section={section} onSection={setSection} />
    <div className="rounded-xl border border-border bg-card p-5 sm:p-6"><div className="mb-6"><h3 className="text-lg font-semibold tracking-tight">{admin(section)}</h3><p className="mt-1 text-sm text-muted-foreground">{admin(`${section}Description`)}</p></div>
    <fieldset hidden={section !== "business"} className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">{business.map(key => <div key={key}>
        <Label htmlFor={`business-${key}`}>{t(`business_${key}`)}</Label>
        <Input id={`business-${key}`} {...form.register(`business.${key}`)} aria-describedby={`business-${key}-help`} className="mt-2 h-10" aria-invalid={!!form.formState.errors.business?.[key]}/><FieldGuidance id={`business-${key}-help`} guide={key === "email" ? "email" : "business"} error={form.formState.errors.business?.[key]} />
        </div>)}</fieldset><fieldset hidden={section !== "pricing"} className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">{pricing.map(key => <div key={key}>
        <Label htmlFor={key}>{t(`rate_${key}`)}</Label>
        <Input id={key} type="number" min={0} step={key === "leadDays" ? 1 : 0.01} {...form.register(`pricing.${key}`, { valueAsNumber: true })} className="mt-2 h-10" aria-invalid={!!form.formState.errors.pricing?.[key]} aria-describedby={`${key}-help`} /><FieldGuidance id={`${key}-help`} guide={key === "leadDays" ? "leadTime" : "rates"} error={form.formState.errors.pricing?.[key]} />
        </div>)}</fieldset>
    <div hidden={section !== "products"} className="space-y-6"><OfferSettings form={form} /><div>
    <Label htmlFor="approved">{t("approvedModels")}</Label>
    <Textarea id="approved" defaultValue={settings?.approvedModelIds.join(", ") || ""} onChange={e => form.setValue("approvedModelIds", e.target.value.split(/[\s,]+/).filter(Boolean), { shouldValidate: true })} className="mt-2"/>
    <p className="mt-2 text-xs text-muted-foreground">{t("approvedHelp")}</p>
    </div><StudioProfileSettings form={form} /></div><CommerceSettings form={form} section={section} /><div hidden={section !== "launch"}><SalesControls form={form} onSection={setSection} /></div></div><SettingsErrors errors={form.formState.errors} onSection={setSection} /><div className="sticky bottom-0 z-20 flex items-center justify-end gap-4 border-t border-border bg-background py-4">{children}<Button type="submit" disabled={pending} className="h-11 px-6">{t("saveSettings")}</Button></div>
    </form>;
}
