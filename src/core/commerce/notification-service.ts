import "server-only";
import { z } from "zod";
import { requireScheduler } from "@/core/commerce/scheduler-auth";
import { requireAdmin } from "@/core/commerce/admin-service";
import { adminDatabase } from "@/core/supabase/server";
import { apiClient } from "@/core/network";
function destination() {
  const value = process.env.ORDER_NOTIFICATION_WEBHOOK_URL;
  if (!value || !process.env.ORDER_NOTIFICATION_WEBHOOK_SECRET) return null;
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password ? url.href : null; } catch { return null; }
}
export function notificationDeliveryConfigured() { return !!destination(); }
export async function notificationSnapshot() {
  await requireAdmin();
  const { data, error } = await adminDatabase().from("order_notifications").select("id,state,attempts,created_at").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("DATABASE_ERROR");
  return { configured: !!destination(), notifications: data || [] };
}
export async function dispatchNotifications() {
  await requireAdmin();
  return deliverPendingNotifications();
}
export async function dispatchScheduledNotifications(request: Request) {
  requireScheduler(request);
  return deliverPendingNotifications();
}
async function deliverPendingNotifications() {
  const url = destination();
  if (!url) throw new Error("NOTIFICATIONS_NOT_CONFIGURED");
  const db = adminDatabase();
  const recovered = await db.from("order_notifications").update({ state: "pending" }).eq("state", "sending").lt("locked_at", new Date(Date.now() - 5 * 60_000).toISOString());
  if (recovered?.error) throw new Error("DATABASE_ERROR");
  const { data: pending, error } = await db.from("order_notifications").select("id,payload,attempts").in("state", ["pending", "failed"]).lt("attempts", 5).order("created_at", { ascending: true }).limit(5);
  if (error) throw new Error("DATABASE_ERROR");
  let sent = 0, failed = 0;
  await Promise.all((pending || []).map(async item => {
    const { data: claimed, error: claimError } = await db.from("order_notifications").update({ state: "sending", attempts: item.attempts + 1, locked_at: new Date().toISOString() }).eq("id", item.id).eq("attempts", item.attempts).in("state", ["pending", "failed"]).select("id").maybeSingle();
    if (claimError || !claimed) return;
    try {
      await apiClient.post(url, { eventId: item.id, ...item.payload }, { timeoutMs: 10000, retries: 0, headers: { Authorization: `Bearer ${process.env.ORDER_NOTIFICATION_WEBHOOK_SECRET}`, "Idempotency-Key": item.id } });
      const result = await db.from("order_notifications").update({ state: "sent", sent_at: new Date().toISOString() }).eq("id", item.id).eq("state", "sending");
      if (result.error) throw new Error("DATABASE_ERROR");
      sent++;
    } catch { await db.from("order_notifications").update({ state: "failed" }).eq("id", item.id).eq("state", "sending"); failed++; }
  }));
  return { sent, failed };
}

export async function retryNotification(raw: unknown) {
  await requireAdmin();
  const { id } = z.object({ id: z.uuid() }).parse(raw);
  const { data, error } = await adminDatabase().from("order_notifications").update({ state: "pending", attempts: 0, locked_at: null }).eq("id", id).eq("state", "failed").select("id").maybeSingle();
  if (error) throw new Error("DATABASE_ERROR");
  if (!data) throw new Error("NOT_FOUND");
  return { queued: true };
}
