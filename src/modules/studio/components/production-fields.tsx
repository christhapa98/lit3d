"use client";
import { FieldGuidance } from "@/modules/studio/components/field-guidance";
import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Order } from "@/core/commerce/types";
export function ProductionFields({ value, onChange, order }: { value: NonNullable<Order["production"]>; onChange: (value: NonNullable<Order["production"]>) => void; order: Order }) {
  const t = useTranslations("Commerce");
  return <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="sm:col-span-2"><FieldGuidance id={`${order.id}-production-help`} guide="production" /><FieldGuidance id={`${order.id}-payment-help`} guide="payment" /></div>
    {(["operator", "printer", "paymentReference", "readyDate"] as const).map(key => <div key={key}><Label htmlFor={`${order.id}-${key}`}>{t(key)}</Label><Input id={`${order.id}-${key}`} type={key === "readyDate" ? "date" : "text"} value={value[key]} onChange={event => onChange({ ...value, [key]: event.target.value })} className="mt-2 h-11" /></div>)}
    <div className="sm:col-span-2"><Label htmlFor={`${order.id}-production-note`}>{t("productionNote")}</Label><Textarea id={`${order.id}-production-note`} value={value.note} onChange={event => onChange({ ...value, note: event.target.value })} className="mt-2" /></div>
    {order.cancellation_request && <p className="rounded-lg bg-muted p-3 text-sm sm:col-span-2">{t("cancellationRequested")}: {order.cancellation_request}</p>}
  </div>;
}
