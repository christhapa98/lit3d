"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useNotifications } from "@/modules/studio/hooks/use-notifications";
export function NotificationPanel() {
  const t = useTranslations("Commerce"), notifications = useNotifications();
  return <section className="rounded-xl border border-border p-5"><h2 className="text-xl font-medium">{t("notifications")}</h2>
    <p className="mt-3 text-sm text-muted-foreground">{t(notifications.query.data?.configured ? "notificationsReady" : "notificationsSetup")}</p>
    {notifications.query.data && <p className="mt-3 text-sm">{t("notificationCounts", { pending: notifications.query.data.notifications.filter(item => item.state !== "sent").length, sent: notifications.query.data.notifications.filter(item => item.state === "sent").length })}</p>}
    <Button disabled={!notifications.query.data?.configured || notifications.dispatch.isPending} onClick={() => notifications.dispatch.mutate()} className="mt-4 h-11">{t("dispatchNotifications")}</Button>
    {notifications.dispatch.data && <p role="status" className="mt-3 text-sm">{t("deliveryResult", notifications.dispatch.data.data)}</p>}
    <ul className="mt-4 space-y-3">{notifications.query.data?.notifications.filter(item => item.state === "failed").map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 text-sm"><span className="font-mono">{item.id}</span><Button variant="outline" disabled={!notifications.query.data?.configured || notifications.retry.isPending} onClick={() => notifications.retry.mutate(item.id)}>{t("retryNotification")}</Button></li>)}</ul>
    {notifications.retry.isSuccess && <p role="status" className="mt-3 text-sm">{t("notificationRequeued")}</p>}
    {(notifications.query.error || notifications.dispatch.error || notifications.retry.error) && <p role="alert" className="mt-3 text-sm text-destructive">{t("requestFailed")}</p>}
  </section>;
}
