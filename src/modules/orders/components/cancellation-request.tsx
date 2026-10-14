"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Link } from "@/core/i18n/routing";
import type { Order } from "@/core/commerce/types";
import { useCancellation } from "@/modules/orders/hooks/use-cancellation";
export function CancellationRequest({ order }: { order: Order }) {
  const t = useTranslations("Commerce"), request = useCancellation(order.id);
  return <section className="mt-6 space-y-3">
    <Link href="/support" className="inline-flex min-h-11 items-center underline">{t("support")}</Link>
    {order.cancellation_request || request.mutation.isSuccess ? <p role="status" className="text-sm">{t("cancellationRequested")}</p> : ["received", "confirmed", "queued"].includes(order.status) && <details className="rounded-lg border border-border p-4"><summary className="cursor-pointer text-sm font-medium">{t("requestCancellation")}</summary><Label htmlFor="cancel-reason" className="mt-4">{t("cancellationReason")}</Label><Textarea id="cancel-reason" maxLength={1000} value={request.reason} onChange={event => request.setReason(event.target.value)} className="mt-2" /><p className="mt-3 text-xs text-muted-foreground">{t("cancellationReview")}</p><Button disabled={request.reason.trim().length < 5 || request.mutation.isPending} onClick={() => request.mutation.mutate()} className="mt-3 h-11">{t("requestCancellation")}</Button>{request.mutation.isError && <p role="alert" className="mt-3 text-sm text-destructive">{t("requestFailed")}</p>}</details>}
  </section>;
}
